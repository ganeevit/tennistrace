package app.racketjournal.local;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.graphics.Color;
import android.hardware.usb.UsbAccessory;
import android.hardware.usb.UsbDevice;
import android.hardware.usb.UsbManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.util.Log;
import android.view.WindowInsets;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.time.ZonedDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

public final class TraceActivity extends Activity {
    private static final String DOCUMENT = "https://tennis-trace.invalid/journal.html";
    private static final String PROJECT = "https://github.com/ganeevit/tennistrace";
    private static final int FILES = 410, SAVE = 411, LEGACY = 412, POP_ARCHIVE = 413;
    private static final ExecutorService DISK = Executors.newSingleThreadExecutor();
    private static final String POLICY = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; connect-src 'none'; frame-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'";
    private final Object pickerLock = new Object();
    private final List<String> deferred = new ArrayList<>();
    private WebView web;
    private JournalNavigation navigation;
    private String selectedSection="sessions", uiLanguage="en", journalRoute="";
    private boolean backPending, syncBusy;
    private JournalStore store;
    private SensorRadio radio;
    private volatile byte[] page;
    private volatile String feedbackForm;
    private volatile boolean dead;
    private boolean ready, awaitingResult, journalFiles;
    private int picker;
    private File exportStage;
    private ValueCallback<Uri[]> filesCallback;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        store = JournalStore.get(this);
        radio = new SensorRadio(this);
        if (state != null) {
            int pending = state.getInt("picker", 0);
            journalFiles = pending == FILES && state.getBoolean("journalFiles");
            String stage = state.getString("stage");
            if (pending == SAVE && stage != null && stage.matches("trace-save-[a-zA-Z0-9-]+\\.(json|sqlite)")) {
                File file = new File(getCacheDir(), stage);
                if (file.isFile()) { picker = SAVE; exportStage = file; }
            } else if (pending == LEGACY || pending == POP_ARCHIVE || pending == FILES) picker = pending;
        }
        awaitingResult = picker != 0;
        if (state!=null) {
            String reopened=state.getString("section","sessions");
            if (JournalNavigation.accepts(reopened)) selectedSection=reopened;
            uiLanguage=state.getString("journalLanguage","en");
            journalRoute=state.getString("journalRoute","");
        } else uiLanguage=java.util.Locale.getDefault().getLanguage();
        final Bundle localHistory=state==null ? null : state.getBundle("journalHistory");
        web = new WebView(this);
        android.widget.FrameLayout viewport=new android.widget.FrameLayout(this);
        viewport.setBackgroundColor(Color.rgb(21,33,29));
        android.widget.LinearLayout pages=new android.widget.LinearLayout(this);
        pages.setOrientation(android.widget.LinearLayout.VERTICAL);
        viewport.addView(pages,new android.widget.FrameLayout.LayoutParams(-1,-1));
        pages.addView(web,new android.widget.LinearLayout.LayoutParams(-1,0,1));
        navigation=new JournalNavigation(this,this::openSection);
        navigation.select(selectedSection,uiLanguage);
        pages.addView(navigation,new android.widget.LinearLayout.LayoutParams(-1,navigation.dp(66)));
        setContentView(viewport);
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            android.view.WindowInsetsController bars=getWindow().getInsetsController();
            if (bars!=null) bars.setSystemBarsAppearance(0,android.view.WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS | android.view.WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS);
            viewport.setOnApplyWindowInsetsListener((view, insets) -> {
                android.graphics.Insets edges = insets.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                view.setPadding(edges.left, edges.top, edges.right, edges.bottom);
                return WindowInsets.CONSUMED;
            });
            viewport.requestApplyInsets();
        }
        getWindow().setStatusBarColor(Color.rgb(25, 62, 54));
        getWindow().setNavigationBarColor(Color.rgb(21,33,29));
        if (Build.VERSION.SDK_INT>=29) getWindow().setNavigationBarContrastEnforced(false);
        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setAllowFileAccessFromFileURLs(false);
        settings.setAllowUniversalAccessFromFileURLs(false);
        settings.setBlockNetworkLoads(true);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setJavaScriptCanOpenWindowsAutomatically(false);
        settings.setSupportMultipleWindows(false);
        settings.setCacheMode(WebSettings.LOAD_NO_CACHE);
        WebView.setWebContentsDebuggingEnabled(false);
        web.addJavascriptInterface(new Bridge(), "TennisJournal");
        web.setWebViewClient(new LocalClient());
        web.setWebChromeClient(new Chrome());
        DISK.execute(() -> {
            String document;
            try { document = readDocument(); }
            catch (Exception e) {
                report(e);
                runOnUiThread(() -> { if (!dead) new AlertDialog.Builder(this).setMessage(words("The offline page could not be opened.", "Не удалось открыть встроенную страницу.", "No se pudo abrir la página sin conexión.")).setPositiveButton(android.R.string.ok, (d,w) -> finish()).show(); });
                return;
            }
            JournalStore.Changes changes = null;
            try { changes = LegacyJournal.installed(this, store); }
            catch (Exception e) { notifyError(e, words("The installed legacy journal could not be imported.", "Не удалось импортировать прежний дневник.", "No se pudo importar el diario anterior instalado.")); }
            final JournalStore.Changes migrated = changes;
            runOnUiThread(() -> {
                if (dead) return;
                page = document.getBytes(StandardCharsets.UTF_8);
                if (localHistory==null || web.restoreState(localHistory)==null) web.loadUrl(DOCUMENT+journalRoute);
                if (migrated != null) journalChange(migrated,false);
            });
        });
    }

    private String readDocument() throws IOException {
        ByteArrayOutputStream all = new ByteArrayOutputStream();
        try (InputStream input = getAssets().open("journal.html")) { copy(input, all, 16 * JournalData.MIB); }
        String html = new String(all.toByteArray(), StandardCharsets.UTF_8);
        Matcher form = Pattern.compile("<meta name=\"feedback-form\" content=\"(https://tally\\.so/r/[-_a-zA-Z0-9]+)\">").matcher(html);
        feedbackForm = form.find() ? form.group(1) : null;
        Matcher head = Pattern.compile("<head(?:\\s[^>]*)?>", Pattern.CASE_INSENSITIVE).matcher(html);
        if (!head.find()) throw JournalData.invalid();
        return html.substring(0, head.end()) + "<meta http-equiv=\"Content-Security-Policy\" content=\"" + POLICY + "\">" + html.substring(head.end());
    }

    private static boolean local(Uri u) {
        return u != null && DOCUMENT.equals(u.buildUpon().fragment(null).build().toString());
    }

    private boolean project(Uri u) {
        if (u == null) return false;
        String target = u.toString();
        if (feedbackForm != null && target.startsWith(feedbackForm + "?diagnostics=")) {
            String summary = u.getQueryParameter("diagnostics");
            return target.length() <= 1800 && u.getFragment() == null && !target.contains("&")
                    && summary != null && summary.matches("[A-Za-z0-9 ._=/\\n-]{1,600}");
        }
        return PROJECT.equals(target) || (PROJECT + "/").equals(target)
                || (PROJECT + "/releases").equals(target) || (PROJECT + "/releases/latest").equals(target)
                || (PROJECT + "/issues").equals(target) || target.equals(feedbackForm);
    }

    private final class LocalClient extends WebViewClient {
        @Override public boolean shouldOverrideUrlLoading(WebView w, WebResourceRequest req) {
            Uri url = req.getUrl();
            if (req.isForMainFrame() && local(url)) return false;
            if (req.isForMainFrame() && req.hasGesture() && project(url)) {
                try { startActivity(new Intent(Intent.ACTION_VIEW, url).addCategory(Intent.CATEGORY_BROWSABLE)); }
                catch (ActivityNotFoundException e) { toast(words("No browser is available.", "Браузер недоступен.", "No hay un navegador disponible.")); }
            }
            return true;
        }
        @Override public WebResourceResponse shouldInterceptRequest(WebView w, WebResourceRequest req) {
            byte[] loaded = page;
            if (req.isForMainFrame() && "GET".equals(req.getMethod()) && local(req.getUrl()) && loaded != null) {
                return new WebResourceResponse("text/html", "UTF-8", 200, "OK", Collections.singletonMap("Content-Security-Policy", POLICY), new ByteArrayInputStream(loaded));
            }
            return new WebResourceResponse("text/plain", "UTF-8", 403, "Forbidden", Collections.emptyMap(), new ByteArrayInputStream(new byte[0]));
        }
        @Override public void onPageStarted(WebView w, String url, android.graphics.Bitmap icon) {
            if (ready) radio.lifecycle();
            ready = false;
            super.onPageStarted(w, url, icon);
        }
        @Override public void onPageFinished(WebView w, String url) {
            if (!local(Uri.parse(url)) || dead) return;
            ready = true;
            for (String script : deferred) w.evaluateJavascript(script, null);
            deferred.clear();
        }
    }

    private final class Chrome extends WebChromeClient {
        @Override public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
            if (!reserve(FILES)) { callback.onReceiveValue(null); busy(); return true; }
            filesCallback = callback;
            String accept = String.join(",", params.getAcceptTypes()).toLowerCase(java.util.Locale.ROOT);
            journalFiles = params.getMode() != FileChooserParams.MODE_OPEN_MULTIPLE &&
                    (accept.contains("application/json") || accept.contains(".json")) &&
                    (accept.contains("application/vnd.sqlite3") || accept.contains(".sqlite"));
            Intent intent = openIntent();
            intent.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, params.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE);
            if (!launch(intent, FILES)) finishFiles(null);
            return true;
        }
    }

    String uiWords(String en,String ru,String es) {
        return "ru".equals(uiLanguage)?ru:"es".equals(uiLanguage)?es:en;
    }
    private void openSection(String target) {
        if (dead || syncBusy || !JournalNavigation.accepts(target)) return;
        String key=JSONObject.quote(target);
        script("if(typeof window.TennisTraceOpenSection==='function'){window.TennisTraceOpenSection("+key+")}else{location.hash="+key+"}",null);
    }

    public final class Bridge {
        @JavascriptInterface public void setSyncBusy(boolean busy) {
            runOnUiThread(() -> {
                if (dead) return;
                syncBusy=busy;
                navigation.setBusy(busy);
            });
        }

        @JavascriptInterface public void showSection(String section, String language, String route) {
            if (!JournalNavigation.accepts(section) || route==null || route.length()>2048 ||
                    (!route.isEmpty() && !route.startsWith("#"))) return;
            final String locale="ru".equals(language)||"es".equals(language)?language:"en";
            runOnUiThread(() -> {
                if (dead) return;
                selectedSection=section; uiLanguage=locale; journalRoute=route;
                navigation.select(section,locale);
            });
        }

        @JavascriptInterface public String exchange(String message) {
            try {
                if (dead) throw JournalData.invalid();
                JSONObject req = JournalData.object(message, JournalData.REQUEST_CHARS);
                String op = req.optString("op", "");
                Object value = JSONObject.NULL;
                if ("list".equals(op)) return store.listReply();
                if ("put".equals(op)) store.put(req.optJSONArray("rows"), false, false);
                else if ("ingest".equals(op)) value=store.put(req.optJSONArray("rows"),true,false,null,null,radio::legacySlot,req.optBoolean("sensorTransfer")).receipt();
                else if ("restore".equals(op)) {
                    if ((!req.isNull("extras") && req.optJSONObject("extras")==null) || (!req.isNull("deletedIds") && req.optJSONArray("deletedIds")==null)) throw JournalData.invalid();
                    value=store.put(req.optJSONArray("rows"),true,true,req.optJSONObject("extras"),req.optJSONArray("deletedIds"),radio::legacySlot,false).receipt();
                } else if ("transferMeta".equals(op)) value=store.transferMeta();
                else if ("remove".equals(op)) store.remove(req.optJSONArray("ids"));
                else if ("export".equals(op) || "exportSqlite".equals(op)) value = beginExport(req, op);
                else if ("chooseLegacy".equals(op)) value = chooseLegacy();
                else if ("choosePopArchive".equals(op)) value = choosePopArchive();
                else if ("version".equals(op)) value = appVersion();
                else if ("diagnostics".equals(op)) value = diagnostics();
                else if ("copy".equals(op)) {
                    Object text = req.opt("text");
                    if (!(text instanceof String) || ((String)text).length() > 65536) throw JournalData.invalid();
                    android.content.ClipboardManager clipboard = (android.content.ClipboardManager)getSystemService(Context.CLIPBOARD_SERVICE);
                    value = false;
                    if (clipboard != null) {
                        try {
                            clipboard.setPrimaryClip(ClipData.newPlainText("Tennis Trace",(String)text));
                            value = true;
                        } catch (RuntimeException unavailable) {
                            // The web dialog keeps the reviewed text available for manual copying.
                        }
                    }
                }
                else throw JournalData.invalid();
                return new JSONObject().put("ok", true).put("value", value).toString();
            } catch (Exception e) {
                report(e);
                return "{\"ok\":false,\"error\":" + JSONObject.quote(message(e, words("The journal operation failed.", "Не удалось выполнить операцию с дневником.", "No se pudo completar la operación del diario."))) + "}";
            }
        }
        @JavascriptInterface public boolean chooseLegacy() {
            return chooseArchive(LEGACY);
        }
        @JavascriptInterface public boolean choosePopArchive() { return chooseArchive(POP_ARCHIVE); }
        private boolean chooseArchive(int kind) {
            if (!reserve(kind)) { busy(); return false; }
            runOnUiThread(() -> { if (!launch(openIntent(), kind)) release(kind); });
            return true;
        }
        @JavascriptInterface public String radio(String message) { return radio.request(message); }
    }

    private boolean beginExport(JSONObject req, String op) throws Exception {
        boolean sqlite = "exportSqlite".equals(op);
        if (!reserve(SAVE)) throw new JournalData.Fault(busyText());
        File stage = null;
        try {
            stage = File.createTempFile("trace-save-", sqlite ? ".sqlite" : ".json", getCacheDir());
            if (sqlite) store.backup(stage);
            else {
                Object data = req.opt("data");
                if (!(data instanceof String)) throw JournalData.invalid();
                JournalData.transferEnvelope((String) data);
                try (FileOutputStream stream = new FileOutputStream(stage)) {
                    stream.write(((String) data).getBytes(StandardCharsets.UTF_8));
                }
            }
            synchronized (pickerLock) { if (dead || picker != SAVE) throw JournalData.invalid(); exportStage = stage; }
            runOnUiThread(() -> {
                Intent save = new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                        .setType(sqlite ? "application/vnd.sqlite3" : "application/json")
                        .putExtra(Intent.EXTRA_TITLE, "tennis-trace-" + java.time.LocalDate.now() + (sqlite ? ".sqlite" : ".json"));
                if (!launch(save, SAVE)) finishExport(false, false);
            });
            return true;
        } catch (Exception e) { removeStage(stage); release(SAVE); throw e; }
    }

    private static Intent openIntent() { return new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"); }
    private boolean reserve(int what) {
        synchronized (pickerLock) { if (dead || picker != 0) return false; picker = what; awaitingResult=false; return true; }
    }
    private void release(int what) { synchronized (pickerLock) { if (picker == what) picker = 0; } }
    private String busyText() { return words("Finish the open file picker first.", "Сначала закройте окно выбора файла.", "Termina primero la selección de archivos."); }
    private void busy() { toast(busyText()); }
    private boolean launch(Intent intent, int request) {
        if (dead) return false;
        try { startActivityForResult(intent, request); synchronized (pickerLock) { awaitingResult=true; } return true; }
        catch (ActivityNotFoundException | SecurityException e) {
            notifyError(e, words("The system file picker is unavailable.", "Системное окно выбора файла недоступно.", "El selector de archivos no está disponible."));
            return false;
        }
    }
    private static boolean content(Uri uri) { return uri != null && "content".equals(uri.getScheme()) && uri.getAuthority() != null && !uri.getAuthority().isEmpty(); }

    @Override protected void onActivityResult(int request, int result, Intent data) {
        super.onActivityResult(request, result, data);
        if (radio.activityResult(request, result)) return;
        synchronized (pickerLock) { if (request != picker || picker == 0) return; awaitingResult=false; }
        if (request == FILES) {
            if (result != RESULT_OK || data == null) { finishFiles(null); return; }
            Set<Uri> uris = new LinkedHashSet<>();
            ClipData clips = data.getClipData();
            if (clips != null && clips.getItemCount() > 1024) { toast(JournalData.limit().getMessage()); finishFiles(null); return; }
            if (clips != null) for (int i = 0; i < clips.getItemCount(); i++) {
                Uri uri = clips.getItemAt(i).getUri();
                if (!content(uri)) { toast(JournalData.invalid().getMessage()); finishFiles(null); return; }
                uris.add(uri);
            }
            if (content(data.getData())) uris.add(data.getData());
            if (uris.isEmpty()) toast(JournalData.invalid().getMessage());
            if (journalFiles && uris.size() == 1) {
                Uri chosen = uris.iterator().next();
                DISK.execute(() -> routeJournalFile(chosen));
                return;
            }
            finishFiles(uris.isEmpty() ? null : uris.toArray(new Uri[0]));
            return;
        }
        Uri uri = data == null ? null : data.getData();
        if (result != RESULT_OK || !content(uri)) {
            if (result == RESULT_OK) toast(JournalData.invalid().getMessage());
            if (request == SAVE) finishExport(false, result != RESULT_OK); else release(request);
            return;
        }
        if (request == SAVE) {
            final File source;
            synchronized (pickerLock) { source = exportStage; }
            DISK.execute(() -> {
                boolean ok = false;
                try {
                    if (source == null || !source.isFile()) throw JournalData.invalid();
                    try (InputStream in = new FileInputStream(source); OutputStream out = getContentResolver().openOutputStream(uri, "rwt")) {
                        if (out == null) throw JournalData.invalid();
                        copy(in, out, LegacyJournal.FILE_LIMIT);
                        out.flush();
                    }
                    ok = true;
                } catch (Exception e) { notifyError(e, words("Saving failed. The destination file may be incomplete.", "Сохранение не удалось. Выбранный файл может быть неполным.", "El guardado falló. El archivo de destino podría estar incompleto.")); }
                final boolean saved = ok;
                runOnUiThread(() -> finishExport(saved, false));
            });
        } else if (request == LEGACY || request == POP_ARCHIVE) {
            event("journal-restore-start",new JSONObject(),null);
            DISK.execute(() -> {
                try { JournalStore.Changes changes = LegacyJournal.selected(this, store, uri, request == POP_ARCHIVE); runOnUiThread(() -> journalChange(changes,true)); }
                catch (Exception e) { restoreFailure(e); }
                finally { release(request); }
            });
        }
    }

    private void restoreFailure(Exception error) {
        report(error);
        runOnUiThread(() -> event("journal-restore-error",new JSONObject(),null));
    }
    private void routeJournalFile(Uri uri) {
        try {
            byte[] signature = "SQLite format 3\000".getBytes(StandardCharsets.US_ASCII);
            boolean sqlite = true;
            try (InputStream input = getContentResolver().openInputStream(uri)) {
                if (input == null) throw JournalData.invalid();
                for (byte b : signature) {
                    if (input.read() != (b & 255)) { sqlite = false; break; }
                }
            }
            if (!sqlite) {
                runOnUiThread(() -> finishFiles(new Uri[]{uri}));
                return;
            }
            runOnUiThread(() -> event("journal-restore-start",new JSONObject(),null));
            JournalStore.Changes changes = LegacyJournal.selected(this, store, uri, false);
            runOnUiThread(() -> { finishFiles(null); journalChange(changes,true); });
        } catch (Exception e) {
            restoreFailure(e);
            runOnUiThread(() -> finishFiles(null));
        }
    }

    private void finishFiles(Uri[] selected) {
        ValueCallback<Uri[]> cb = filesCallback;
        journalFiles = false;
        filesCallback = null;
        release(FILES);
        if (cb != null) cb.onReceiveValue(selected);
        else if (selected != null) toast(words("The app was restarted. Select the files again.", "Приложение было перезапущено. Выберите файлы еще раз.", "Se reinició la aplicación. Vuelve a seleccionar los archivos."));
    }
    private static void removeStage(File file) {
        if (file != null && file.exists() && !file.delete()) Log.w("TennisTrace", "A temporary export remains in private cache");
    }
    private void finishExport(boolean ok, boolean cancelled) {
        synchronized (pickerLock) { removeStage(exportStage); exportStage = null; if (picker == SAVE) picker = 0; }
        try { event("journal-export", new JSONObject().put("ok", ok).put("cancelled", cancelled), null); }
        catch (JSONException e) { report(e); }
    }
    private void journalChange(JournalStore.Changes changes, boolean restore) {
        try {
            event("journal-change", changes.json().put("restore",restore), null);
            script("if(typeof window.TennisTraceRefresh==='function')window.TennisTraceRefresh()", null);
        } catch (JSONException e) { report(e); }
    }

    void event(String name, JSONObject detail, Runnable delivered) {
        String literal = JSONObject.quote(detail.toString()).replace("\u2028", "\\u2028").replace("\u2029", "\\u2029");
        script("window.dispatchEvent(new CustomEvent(" + JSONObject.quote(name) + ",{detail:JSON.parse(" + literal + ")}))", delivered);
    }
    private void script(String javascript, Runnable delivered) {
        if (dead || web == null || !ready) {
            if (!dead && delivered == null && deferred.size() < 64) deferred.add(javascript);
            if (delivered != null) delivered.run();
            return;
        }
        web.evaluateJavascript(javascript, delivered == null ? null : ignored -> delivered.run());
    }
    private JSONObject appVersion() throws JSONException {
        try {
            PackageInfo app = getPackageManager().getPackageInfo(getPackageName(), 0);
            long code = Build.VERSION.SDK_INT >= 28 ? app.getLongVersionCode() : app.versionCode;
            return new JSONObject().put("appVersion", app.versionName).put("versionCode", code);
        } catch (android.content.pm.PackageManager.NameNotFoundException e) {
            throw new IllegalStateException("Installed package information is unavailable", e);
        }
    }

    private JSONObject diagnostics() throws JSONException {
        PackageInfo provider = WebView.getCurrentWebViewPackage();
        JSONObject out = appVersion().put("sdk", Build.VERSION.SDK_INT).put("android", Build.VERSION.RELEASE)
                .put("model", Build.MODEL).put("build", Build.ID)
                .put("webView", provider == null ? JSONObject.NULL : provider.versionName)
                .put("localTime", ZonedDateTime.now().toString()).put("bluetooth", radio.diagnostics());
        UsbManager usb = (UsbManager) getSystemService(Context.USB_SERVICE);
        JSONArray devices = new JSONArray();
        if (usb != null) for (UsbDevice device : usb.getDeviceList().values()) devices.put(new JSONObject()
                .put("vendorId", device.getVendorId()).put("productId", device.getProductId()).put("class", device.getDeviceClass()));
        UsbAccessory[] accessories = usb == null ? null : usb.getAccessoryList();
        out.put("usb", new JSONObject().put("devices", devices).put("accessories", accessories == null ? 0 : accessories.length)
                .put("present", devices.length() > 0 || (accessories != null && accessories.length > 0)));
        return out;
    }
    private static void copy(InputStream in, OutputStream out, long max) throws IOException {
        byte[] buffer = new byte[65536];
        long length = 0;
        int n;
        while ((n = in.read(buffer)) != -1) {
            if (n == 0) continue;
            length += n;
            if (length > max) throw JournalData.limit();
            out.write(buffer, 0, n);
        }
    }
    static String words(String en,String ru,String es) { return JournalData.words(en,ru,es); }
    static void report(Exception e) { Log.w("TennisTrace", "Operation failed (" + e.getClass().getSimpleName() + ")"); }
    static String message(Exception e, String fallback) { return e instanceof JournalData.Fault ? e.getMessage() : fallback; }
    private void notifyError(Exception e, String fallback) { report(e); toast(message(e, fallback)); }
    void toast(String text) { runOnUiThread(() -> { if (!dead) Toast.makeText(this, text, Toast.LENGTH_LONG).show(); }); }
    @Override public void onRequestPermissionsResult(int request, String[] permissions, int[] results) {
        super.onRequestPermissionsResult(request, permissions, results);
        radio.permissionResult(request);
    }
    @Override public void onBackPressed() {
        if (syncBusy) return;
        if (!radio.beforeBack(this::navigateBack)) navigateBack();
    }
    private void navigateBack() {
        if (dead || backPending) return;
        if (web==null || !ready) { historyBack(); return; }
        backPending=true;
        web.evaluateJavascript("typeof window.TennisTraceBack==='function' && window.TennisTraceBack()===true", handled -> {
            backPending=false;
            if (!dead && !"true".equals(handled)) historyBack();
        });
    }
    private void historyBack() {
        if (web != null && web.canGoBack()) {
            android.webkit.WebBackForwardList history=web.copyBackForwardList();
            int previous=history.getCurrentIndex()-1;
            if (previous>=0 && local(Uri.parse(history.getItemAtIndex(previous).getUrl()))) { web.goBack(); return; }
        }
        super.onBackPressed();
    }
    @Override protected void onStart() { super.onStart(); radio.started(); }
    @Override protected void onStop() { super.onStop(); radio.stopped(); }
    @Override protected void onSaveInstanceState(Bundle state) {
        super.onSaveInstanceState(state);
        state.putString("section",selectedSection); state.putString("journalLanguage",uiLanguage);
        state.putString("journalRoute",journalRoute);
        if (ready && web!=null) {
            Bundle history=new Bundle();
            if (web.saveState(history)!=null) state.putBundle("journalHistory",history);
        }
        synchronized (pickerLock) { state.putInt("picker", awaitingResult ? picker : 0); state.putBoolean("journalFiles", journalFiles); if (awaitingResult && exportStage != null) state.putString("stage", exportStage.getName()); }
    }
    @Override protected void onDestroy() {
        radio.destroy();
        dead = true;
        if (filesCallback != null) finishFiles(null);
        if (isFinishing()) { synchronized (pickerLock) { removeStage(exportStage); exportStage = null; } }
        if (web != null) { web.removeJavascriptInterface("TennisJournal"); web.stopLoading(); web.destroy(); web = null; }
        super.onDestroy();
    }
}
