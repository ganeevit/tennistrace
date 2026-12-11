package app.racketjournal.local;

import android.app.Activity;
import android.app.Dialog;
import android.content.res.ColorStateList;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.ColorDrawable;
import android.graphics.drawable.GradientDrawable;
import android.graphics.drawable.RippleDrawable;
import android.os.Build;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.Window;
import android.view.WindowInsets;
import android.view.WindowManager;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.ImageButton;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.ScrollView;
import android.widget.TextView;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.function.Consumer;

/** A native choice sheet. Rows keep their device identity as advertisements arrive. */
final class SensorPickerSheet extends Dialog {
    interface Words { String get(String en, String ru, String es); }
    private static final int SURFACE = 0xff19221c, SURFACE_2 = 0xff202c24, SURFACE_3 = 0xff29392d;
    private static final int LINE = 0xff364438, INK = 0xfff0f3e9, MUTED = 0xffb7c1b6, GREEN = 0xffc6ef91;
    private static final int MATCH = ViewGroup.LayoutParams.MATCH_PARENT, WRAP = ViewGroup.LayoutParams.WRAP_CONTENT;
    private final Activity host;
    private final boolean wristband;
    private final Words words;
    private final Consumer<String> choose;
    private final SensorPickerDevices devices;
    private final Map<String,DeviceRow> rows = new HashMap<>();
    private final FrameLayout root;
    private final LinearLayout scanBar, featured, others, disclosure;
    private final TextView status, hint, otherLabel;
    private final ImageView arrow;
    private final ProgressBar progress;
    private final Button retryButton;
    private boolean expanded, searching = true, failed, scheduled;
    private final Runnable paint = this::render;

    SensorPickerSheet(Activity host, boolean wristband, Words words, Consumer<String> choose, Runnable retry, Runnable cancel) {
        super(host, android.R.style.Theme_Material_NoActionBar);
        this.host = host;
        this.wristband = wristband;
        this.words = words;
        this.choose = choose;
        devices = new SensorPickerDevices(wristband);
        requestWindowFeature(Window.FEATURE_NO_TITLE);
        String title = wristband ? w("Choose a POP wristband", "Выберите браслет POP", "Elige una pulsera POP")
                : w("Choose a PLAY racket", "Выберите ракетку PLAY", "Elige una raqueta PLAY");
        setTitle(title);
        setOnCancelListener(d -> cancel.run());
        Window window = getWindow();
        window.setBackgroundDrawable(new ColorDrawable(Color.TRANSPARENT));
        window.clearFlags(WindowManager.LayoutParams.FLAG_DIM_BEHIND);
        window.addFlags(WindowManager.LayoutParams.FLAG_DRAWS_SYSTEM_BAR_BACKGROUNDS);
        window.setStatusBarColor(Color.TRANSPARENT);
        window.setNavigationBarColor(Color.TRANSPARENT);
        if (Build.VERSION.SDK_INT >= 29) {
            window.setNavigationBarContrastEnforced(false);
            window.setStatusBarContrastEnforced(false);
        }
        if (Build.VERSION.SDK_INT >= 30) window.setDecorFitsSystemWindows(false);
        else window.getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);

        root = new FrameLayout(host);
        root.setBackgroundColor(0xb8050c09);
        root.setImportantForAccessibility(View.IMPORTANT_FOR_ACCESSIBILITY_NO);
        root.setOnClickListener(v -> cancel());
        ScrollView sheet = new ScrollView(host) {
            @Override protected void onMeasure(int widthSpec, int heightSpec) {
                int width = Math.min(MeasureSpec.getSize(widthSpec), dp(520));
                int bottom = getPaddingBottom();
                int cap = bottom + Math.round((MeasureSpec.getSize(heightSpec) - bottom) * .86f);
                super.onMeasure(MeasureSpec.makeMeasureSpec(width, MeasureSpec.EXACTLY), MeasureSpec.makeMeasureSpec(Math.max(0, cap), MeasureSpec.AT_MOST));
            }
        };
        float radius = dp(18);
        GradientDrawable surface = shape(SURFACE, 0, LINE);
        surface.setCornerRadii(new float[]{radius, radius, radius, radius, 0, 0, 0, 0});
        sheet.setBackground(surface);
        sheet.setPadding(dp(1), dp(1), dp(1), dp(1));
        sheet.setClipToPadding(true);
        sheet.setVerticalScrollBarEnabled(true);
        root.addView(sheet, new FrameLayout.LayoutParams(MATCH, WRAP, Gravity.BOTTOM | Gravity.CENTER_HORIZONTAL));
        root.setOnApplyWindowInsetsListener((view, insets) -> {
            int l, t, r, b;
            if (Build.VERSION.SDK_INT >= 30) {
                android.graphics.Insets edges = insets.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                l = edges.left; t = edges.top; r = edges.right; b = edges.bottom;
            } else {
                l = insets.getSystemWindowInsetLeft(); t = insets.getSystemWindowInsetTop();
                r = insets.getSystemWindowInsetRight(); b = insets.getSystemWindowInsetBottom();
                if (Build.VERSION.SDK_INT >= 28 && insets.getDisplayCutout() != null) {
                    android.view.DisplayCutout cutout = insets.getDisplayCutout();
                    l = Math.max(l, cutout.getSafeInsetLeft()); t = Math.max(t, cutout.getSafeInsetTop());
                    r = Math.max(r, cutout.getSafeInsetRight()); b = Math.max(b, cutout.getSafeInsetBottom());
                }
            }
            view.setPadding(l, t, r, 0);
            sheet.setPadding(dp(1), dp(1), dp(1), b + dp(1));
            return insets;
        });
        LinearLayout body = column();
        body.setPadding(dp(12), dp(4), dp(12), dp(12));
        body.setClickable(true);
        body.setImportantForAccessibility(View.IMPORTANT_FOR_ACCESSIBILITY_NO);
        sheet.addView(body);
        LinearLayout header = line();
        header.setPadding(dp(6), dp(2), 0, dp(2));
        TextView heading = text(20, INK, true);
        heading.setText(title);
        if (Build.VERSION.SDK_INT >= 28) {
            heading.setAccessibilityHeading(true);
            sheet.setAccessibilityPaneTitle(title);
        }
        header.addView(heading, flexible());
        ImageButton close = new ImageButton(host);
        close.setImageResource(R.drawable.picker_close);
        close.setColorFilter(MUTED);
        close.setBackground(ripple(Color.TRANSPARENT, 24, 0));
        close.setContentDescription(w("Cancel", "Отмена", "Cancelar"));
        close.setTooltipText(close.getContentDescription());
        close.setOnClickListener(v -> cancel());
        header.addView(close, new LinearLayout.LayoutParams(dp(48), dp(48)));
        body.addView(header);
        View divider = new View(host);
        divider.setBackgroundColor(LINE);
        body.addView(divider, MATCH, dp(1));

        scanBar = line();
        scanBar.setPadding(dp(6), dp(3), 0, dp(3));
        LinearLayout search = line();
        search.setMinimumHeight(dp(44));
        progress = new ProgressBar(host, null, android.R.attr.progressBarStyleSmall);
        progress.setIndeterminateTintList(ColorStateList.valueOf(GREEN));
        progress.setImportantForAccessibility(View.IMPORTANT_FOR_ACCESSIBILITY_NO);
        LinearLayout.LayoutParams indicator = new LinearLayout.LayoutParams(dp(16), dp(16));
        indicator.rightMargin = dp(9);
        search.addView(progress, indicator);
        status = text(14, MUTED, false);
        status.setAccessibilityLiveRegion(View.ACCESSIBILITY_LIVE_REGION_POLITE);
        search.addView(status, flexible());
        scanBar.addView(search, flexible());
        retryButton = new Button(host);
        retryButton.setAllCaps(false);
        retryButton.setText(w("Search again", "Повторить поиск", "Buscar de nuevo"));
        retryButton.setTextSize(14);
        retryButton.setTextColor(GREEN);
        retryButton.setTypeface(Typeface.create("sans-serif-medium", Typeface.NORMAL));
        retryButton.setMinWidth(0);
        retryButton.setMinHeight(dp(48));
        retryButton.setMinimumHeight(dp(48));
        retryButton.setPadding(dp(12), dp(6), dp(12), dp(6));
        retryButton.setBackground(ripple(SURFACE_2, 8, LINE));
        retryButton.setOnClickListener(v -> retry.run());
        scanBar.addView(retryButton, WRAP, WRAP);
        body.addView(scanBar);
        sheet.addOnLayoutChangeListener((v,l,t,r,b,ol,ot,or,ob) -> {
            if (r-l == or-ol) return;
            boolean stack = host.getResources().getConfiguration().fontScale >= 1.4f || r-l < dp(310);
            scanBar.setOrientation(stack ? LinearLayout.VERTICAL : LinearLayout.HORIZONTAL);
            search.setLayoutParams(stack ? new LinearLayout.LayoutParams(MATCH, WRAP) : flexible());
        });
        hint = text(15, MUTED, false);
        hint.setPadding(dp(6), 0, dp(6), dp(12));
        body.addView(hint);
        featured = column();
        body.addView(featured);
        disclosure = actionRow();
        disclosure.setPadding(dp(12), dp(8), dp(12), dp(8));
        disclosure.setMinimumHeight(dp(50));
        disclosure.setBackground(ripple(SURFACE_2, 9, LINE));
        otherLabel = text(15, INK, true);
        disclosure.addView(otherLabel, flexible());
        arrow = icon(R.drawable.picker_chevron, MUTED);
        disclosure.addView(arrow, dp(20), dp(20));
        disclosure.setOnClickListener(v -> { expanded = !expanded; render(); });
        body.addView(disclosure, spaced(4));
        others = column();
        body.addView(others);
        setContentView(root);
        render();
    }

    @Override protected void onStart() {
        super.onStart();
        getWindow().setLayout(MATCH, MATCH);
        root.requestApplyInsets();
    }

    void beginSearch() {
        rows.keySet().retainAll(devices.beginSearch());
        searching = true; failed = false;
        queueRender();
    }
    void finishSearch(boolean failed) { searching = false; this.failed = failed; queueRender(); }
    void offer(String address, String advertised, String cached, boolean paired, boolean seen, boolean previous, boolean popService) {
        if (devices.offer(address, advertised, cached, paired, seen, previous, popService)) queueRender();
    }
    String nameOf(String address) {
        String name = devices.nameOf(address);
        return name.isEmpty() ? unnamed() : name;
    }
    private void queueRender() {
        if (!scheduled) { scheduled = true; root.postOnAnimation(paint); }
    }
    private void render() {
        scheduled = false;
        SensorPickerDevices.Groups groups = devices.groups();
        int count = groups.other.size();
        boolean empty = groups.featured.isEmpty();
        setText(status, searching ? w("Searching nearby…", "Идёт поиск поблизости…", "Buscando cerca…")
                : failed ? w("Search failed", "Поиск не удался", "Falló la búsqueda")
                : empty && count == 0 ? w("No devices found", "Устройства не найдены", "No se encontraron dispositivos")
                : w("Search complete", "Поиск завершён", "Búsqueda finalizada"));
        progress.setVisibility(searching ? View.VISIBLE : View.GONE);
        retryButton.setVisibility(searching ? View.GONE : View.VISIBLE);
        hint.setVisibility(empty ? View.VISIBLE : View.GONE);
        if (empty) {
            String help = count > 0 ? w("If your device uses another name, check Other devices.", "Если у устройства другое имя, откройте «Другие устройства».", "Si tu dispositivo tiene otro nombre, mira en Otros dispositivos.")
                    : wristband ? w("Turn on your wristband and keep it nearby.", "Включите браслет и держите его рядом.", "Enciende la pulsera y mantenla cerca.")
                    : w("Turn on your racket and keep it nearby.", "Включите ракетку и держите её рядом.", "Enciende la raqueta y mantenla cerca.");
            setText(hint, help);
        }
        place(featured, groups.featured, groups, true);
        disclosure.setVisibility(count == 0 ? View.GONE : View.VISIBLE);
        if (count > 0) {
            String label = w("Other devices", "Другие устройства", "Otros dispositivos") + " (" + count + ")";
            setText(otherLabel, label);
            String state = expanded ? w("Expanded", "Развёрнуто", "Expandido") : w("Collapsed", "Свёрнуто", "Contraído");
            if (Build.VERSION.SDK_INT >= 30) { disclosure.setContentDescription(label); disclosure.setStateDescription(state); }
            else disclosure.setContentDescription(label + ", " + state);
            arrow.setRotation(expanded ? -90 : 90);
        }
        place(others, expanded ? groups.other : Collections.emptyList(), groups, false);
    }
    private void place(LinearLayout section, List<SensorPickerDevices.Device> choices, SensorPickerDevices.Groups groups, boolean primary) {
        for (int i = 0; i < choices.size(); i++) {
            SensorPickerDevices.Device device = choices.get(i);
            DeviceRow row = rows.get(device.address);
            if (row == null) { row = new DeviceRow(device.address); rows.put(device.address, row); }
            row.bind(device, primary, groups.suffixes.get(device.address));
            if (section.getChildAt(i) != row.view) {
                ViewGroup parent = (ViewGroup)row.view.getParent();
                if (parent != null) parent.removeView(row.view);
                section.addView(row.view, i, spaced(primary ? 4 : 2));
            }
        }
        while (section.getChildCount() > choices.size()) section.removeViewAt(section.getChildCount() - 1);
    }

    private final class DeviceRow {
        final LinearLayout view = actionRow();
        final TextView name = text(16, INK, true), detail = text(13, MUTED, false);
        final ImageView symbol = icon(R.drawable.picker_bluetooth, MUTED), chevron = icon(R.drawable.picker_chevron, MUTED);
        Boolean primary;
        DeviceRow(String address) {
            view.setPadding(dp(12), dp(9), dp(10), dp(9));
            view.setMinimumHeight(dp(62));
            view.setOnClickListener(v -> { if (devices.available(address)) choose.accept(address); });
            symbol.setScaleType(ImageView.ScaleType.CENTER_INSIDE);
            symbol.setPadding(dp(7), dp(7), dp(7), dp(7));
            view.addView(symbol, dp(36), dp(36));
            LinearLayout labels = column();
            labels.setPadding(dp(11), 0, dp(6), 0);
            labels.addView(name);
            detail.setPadding(0, dp(3), 0, 0);
            labels.addView(detail);
            view.addView(labels, flexible());
            view.addView(chevron, dp(18), dp(18));
        }
        void bind(SensorPickerDevices.Device device, boolean featured, String suffix) {
            if (primary == null || primary != featured) {
                primary = featured;
                view.setBackground(ripple(featured ? SURFACE_3 : SURFACE, 10, featured ? 0xff495d49 : 0));
                symbol.setImageResource(featured ? (wristband ? R.drawable.picker_band : R.drawable.picker_racket) : R.drawable.picker_bluetooth);
                symbol.setColorFilter(featured ? GREEN : MUTED);
                symbol.setBackground(shape(featured ? 0xff344a34 : SURFACE_2, 9, 0));
                chevron.setColorFilter(featured ? GREEN : MUTED);
            }
            String title = device.name().isEmpty() ? unnamed() : device.name();
            String state;
            if (!device.seen) state = w("Saved on this phone", "Сохранено в телефоне", "Guardado en el teléfono");
            else if (device.paired) state = w("Nearby · paired", "Рядом · сопряжено", "Cerca · vinculado");
            else state = w("Available", "Доступно", "Disponible");
            if (device.lastNearby()) state = w("Previously connected", "Подключалось ранее", "Conectado anteriormente") + " · " + state;
            if (suffix != null && !suffix.isEmpty()) state += " · " + suffix;
            setText(name, title); setText(detail, state);
            view.setContentDescription(title + ", " + state);
        }
    }
    private LinearLayout actionRow() {
        LinearLayout row = new LinearLayout(host) {
            @Override public CharSequence getAccessibilityClassName() { return Button.class.getName(); }
        };
        row.setGravity(Gravity.CENTER_VERTICAL);
        row.setFocusable(true);
        if (Build.VERSION.SDK_INT >= 28) row.setScreenReaderFocusable(true);
        return row;
    }
    private String unnamed() { return w("Unnamed device", "Устройство без имени", "Dispositivo sin nombre"); }
    private String w(String en, String ru, String es) { return words.get(en, ru, es); }
    private int dp(int value) { return Math.round(value * host.getResources().getDisplayMetrics().density); }
    private LinearLayout column() { LinearLayout result = new LinearLayout(host); result.setOrientation(LinearLayout.VERTICAL); return result; }
    private LinearLayout line() { LinearLayout result = new LinearLayout(host); result.setGravity(Gravity.CENTER_VERTICAL); return result; }
    private LinearLayout.LayoutParams flexible() { return new LinearLayout.LayoutParams(0, WRAP, 1); }
    private LinearLayout.LayoutParams spaced(int top) { LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(MATCH, WRAP); p.topMargin = dp(top); return p; }
    private TextView text(int size, int color, boolean medium) {
        TextView text = new TextView(host);
        text.setTextSize(size); text.setTextColor(color); text.setIncludeFontPadding(false);
        if (medium) text.setTypeface(Typeface.create("sans-serif-medium", Typeface.NORMAL));
        return text;
    }
    private static void setText(TextView view, String text) { if (!text.contentEquals(view.getText())) view.setText(text); }
    private ImageView icon(int resource, int color) {
        ImageView image = new ImageView(host); image.setImageResource(resource); image.setColorFilter(color);
        image.setImportantForAccessibility(View.IMPORTANT_FOR_ACCESSIBILITY_NO); return image;
    }
    private GradientDrawable shape(int color, int radius, int stroke) {
        GradientDrawable drawable = new GradientDrawable(); drawable.setColor(color); drawable.setCornerRadius(dp(radius));
        if (stroke != 0) drawable.setStroke(dp(1), stroke);
        return drawable;
    }
    private RippleDrawable ripple(int color, int radius, int stroke) {
        return new RippleDrawable(ColorStateList.valueOf(0x35c6ef91), shape(color, radius, stroke), shape(Color.WHITE, radius, 0));
    }
}
