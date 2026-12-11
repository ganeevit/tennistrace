package app.racketjournal.local;

import android.Manifest;
import android.app.Activity;
import android.bluetooth.*;
import android.bluetooth.le.*;
import android.content.*;
import android.content.pm.PackageManager;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.util.Base64;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.ArrayDeque;
import java.util.Arrays;
import java.util.HashMap;
import java.util.HashSet;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.atomic.AtomicInteger;

/** An app-owned transport for the one peripheral the user selects in the system-permissioned picker. */
final class SensorRadio {
    private static final UUID SERIAL = UUID.fromString("00001101-0000-1000-8000-00805f9b34fb");
    private static final android.os.ParcelUuid POP_SERVICE = android.os.ParcelUuid.fromString("01000000-0000-0000-0000-000000000080");
    private static final UUID CCCD = UUID.fromString("00002902-0000-1000-8000-00805f9b34fb");
    private static final int PERMISSION = 531, ENABLE = 532;
    private static final int MAX_PACKET = 32 * 1024, MAX_PENDING = 20;
    private final TraceActivity host;
    private final Handler main = new Handler(Looper.getMainLooper());
    private final BluetoothAdapter adapter;
    private final ExecutorService streams = Executors.newCachedThreadPool();
    private final Set<Long> pending = new HashSet<>();
    private final ArrayDeque<Work> queue = new ArrayDeque<>();
    private final Map<String,BluetoothGattCharacteristic> attrs = new HashMap<>();
    private final Set<String> ambiguous = new HashSet<>(), subscriptions = new HashSet<>();
    private final Map<String,BluetoothDevice> candidates = new HashMap<>();
    private String previousDeviceKey;
    private long classicPickUntil;
    private final AtomicInteger bufferedBytes = new AtomicInteger(), bufferedEvents = new AtomicInteger();
    private final SharedPreferences history;
    private volatile String phase = "idle";
    private volatile boolean destroyed;
    private volatile int generation;
    private String mode, selectedName, selectedKey;
    private static final class OldDevice {
        final String key,address;
        OldDevice(String key,String address) { this.key=key; this.address=address; }
    }
    private volatile OldDevice oldDevice;
    private BluetoothSocket socket;
    private OutputStream output;
    private BluetoothGatt gatt;
    private int mtu = 23;
    private SensorPickerSheet dialog;
    private PlayConnection preparing;
    private BroadcastReceiver classicScan;
    private ScanCallback leScan;
    private Work picker, active;
    private Runnable timeout, scanDeadline, leaveDeadline, afterLeave;

    SensorRadio(TraceActivity host) {
        this.host = host;
        BluetoothManager manager = (BluetoothManager) host.getSystemService(Context.BLUETOOTH_SERVICE);
        adapter = manager == null ? null : manager.getAdapter();
        history = host.getSharedPreferences("trace-radio-history", Context.MODE_PRIVATE);
    }

    private static final class Work {
        final long seq;
        final String op, mode, channel;
        final byte[] bytes;
        String stage = "";
        Work(JSONObject req) throws Exception {
            Object serial = req.opt("seq");
            if (!(serial instanceof Number)) throw JournalData.invalid();
            double n = ((Number) serial).doubleValue();
            if (n <= 0 || n > 9007199254740991L || n != Math.floor(n)) throw JournalData.invalid();
            seq = (long) n;
            op = req.optString("op", "");
            if (!JournalData.choice(op, "pick", "subscribe", "read", "write", "close")) throw JournalData.invalid();
            mode = req.optString("mode", "");
            if ("pick".equals(op) && !JournalData.choice(mode, "ble", "classic")) throw JournalData.invalid();
            channel = req.optString("write".equals(op) ? "channel" : "characteristic", "").toLowerCase(Locale.ROOT);
            if (JournalData.choice(op, "subscribe", "read", "write") && !"classic".equals(channel)) {
                if (channel.length() != 36 || !UUID.fromString(channel).toString().equals(channel)) throw JournalData.invalid();
            }
            if ("write".equals(op)) {
                Object value = req.opt("base64");
                if (!(value instanceof String) || ((String) value).length() > (MAX_PACKET + 2) / 3 * 4) throw JournalData.limit();
                bytes = Base64.decode((String) value, Base64.NO_WRAP);
                if (bytes.length == 0 || bytes.length > MAX_PACKET || !Base64.encodeToString(bytes, Base64.NO_WRAP).equals(value)) throw JournalData.invalid();
            } else bytes = null;
        }
    }

    String request(String text) {
        try {
            Work req = new Work(JournalData.object(text, 64 * 1024));
            synchronized (pending) {
                if (destroyed || (pending.size() >= MAX_PENDING && !"close".equals(req.op)) || !pending.add(req.seq)) throw new JournalData.Fault(busy());
            }
            main.post(() -> dispatch(req));
            return "{\"ok\":true}";
        } catch (Exception e) {
            String reason = TraceActivity.message(e, JournalData.invalid().getMessage());
            return "{\"ok\":false,\"error\":" + JSONObject.quote(reason) + "}";
        }
    }

    private void dispatch(Work req) {
        if (destroyed) { reply(req, null, interrupted()); return; }
        try {
            if ("close".equals(req.op)) { reset(cancelled(), true); reply(req, null, null); return; }
            if ("pick".equals(req.op)) {
                if (!"idle".equals(phase)) { reply(req, null, busy()); return; }
                picker = req; mode = req.mode; generation++;
                if ("classic".equals(mode)) classicPickUntil = android.os.SystemClock.elapsedRealtime() + 180000;
                history.edit().putLong("attempt", System.currentTimeMillis()).apply();
                if (adapter == null) { reset(unavailable(), false); return; }
                phase = "permission";
                timer(120000, () -> reset(timedOut(), true));
                if (!granted()) host.requestPermissions(permissions(), PERMISSION);
                else enableOrPick();
                return;
            }
            if (!"connected".equals(phase)) { reply(req, null, offline()); return; }
            queue.addLast(req);
            next();
        } catch (RuntimeException e) { TraceActivity.report(e); reset(unavailable(), true); reply(req, null, unavailable()); }
    }

    private String[] permissions() {
        return Build.VERSION.SDK_INT >= 31 ? new String[]{Manifest.permission.BLUETOOTH_SCAN, Manifest.permission.BLUETOOTH_CONNECT}
                : new String[]{Manifest.permission.ACCESS_FINE_LOCATION};
    }
    private boolean granted() {
        for (String p : permissions()) if (host.checkSelfPermission(p) != PackageManager.PERMISSION_GRANTED) return false;
        return true;
    }
    void permissionResult(int code) {
        if (code != PERMISSION || picker == null || !"permission".equals(phase)) return;
        if (!granted()) reset(denied(), false);
        else try { enableOrPick(); } catch (RuntimeException e) { TraceActivity.report(e); reset(unavailable(), false); }
    }
    private void enableOrPick() {
        if (!adapter.isEnabled()) {
            phase = "enable";
            host.startActivityForResult(new Intent(BluetoothAdapter.ACTION_REQUEST_ENABLE), ENABLE);
        } else showPicker();
    }
    boolean activityResult(int code, int result) {
        if (code != ENABLE) return false;
        if (picker == null || !"enable".equals(phase)) return true;
        try {
            if (result == Activity.RESULT_OK && granted() && adapter.isEnabled()) showPicker();
            else reset(cancelled(), false);
        } catch (RuntimeException e) { TraceActivity.report(e); reset(unavailable(), false); }
        return true;
    }

    private void showPicker() {
        phase = "select";
        candidates.clear();
        previousDeviceKey = history.getString("last-device-" + mode, null);
        dialog = new SensorPickerSheet(host, "ble".equals(mode), host::uiWords, this::select, this::scan, () -> reset(cancelled(), false));
        dialog.show();
        scan();
    }
    private void add(BluetoothDevice device, String advertised, boolean seen, boolean popService) {
        if (device == null || dialog == null || !"select".equals(phase)) return;
        int type = device.getType();
        if (("ble".equals(mode) && type == BluetoothDevice.DEVICE_TYPE_CLASSIC) || ("classic".equals(mode) && type == BluetoothDevice.DEVICE_TYPE_LE)) return;
        String address = device.getAddress();
        if (address == null) return;
        boolean previous = previousDeviceKey != null && !candidates.containsKey(address) && previousDeviceKey.equals(sourceKey(device));
        candidates.put(address, device);
        dialog.offer(address, advertised, device.getName(), device.getBondState() == BluetoothDevice.BOND_BONDED, seen, previous, popService);
    }
    private void scan() {
        stopScan();
        if (picker == null || dialog == null || !"select".equals(phase)) return;
        timer(120000, () -> reset(timedOut(), true));
        final int epoch = generation;
        dialog.beginSearch();
        candidates.clear();
        try {
            for (BluetoothDevice device : adapter.getBondedDevices()) add(device, null, false, false);
            if ("classic".equals(mode)) {
                classicScan = new BroadcastReceiver() {
                    boolean started;
                    @Override public void onReceive(Context context, Intent intent) {
                        if (epoch != generation || classicScan != this || !"select".equals(phase)) return;
                        String action = intent.getAction();
                        try {
                            if (BluetoothDevice.ACTION_FOUND.equals(action)) {
                                BluetoothDevice device = intent.getParcelableExtra(BluetoothDevice.EXTRA_DEVICE);
                                add(device, intent.getStringExtra(BluetoothDevice.EXTRA_NAME), true, false);
                            } else if (BluetoothAdapter.ACTION_DISCOVERY_STARTED.equals(action)) started = true;
                            else if (BluetoothAdapter.ACTION_DISCOVERY_FINISHED.equals(action) && started && !adapter.isDiscovering()) finishScan(false);
                        } catch (SecurityException e) { reset(denied(), true); }
                    }
                };
                IntentFilter filter = new IntentFilter(BluetoothDevice.ACTION_FOUND);
                filter.addAction(BluetoothAdapter.ACTION_DISCOVERY_STARTED);
                filter.addAction(BluetoothAdapter.ACTION_DISCOVERY_FINISHED);
                if (Build.VERSION.SDK_INT >= 33) host.registerReceiver(classicScan, filter, Context.RECEIVER_EXPORTED);
                else host.registerReceiver(classicScan, filter);
                if (adapter.isDiscovering()) adapter.cancelDiscovery();
                if (!adapter.startDiscovery()) { finishScan(true); return; }
            } else {
                BluetoothLeScanner scanner = adapter.getBluetoothLeScanner();
                if (scanner == null) { finishScan(true); return; }
                leScan = new ScanCallback() {
                    @Override public void onScanResult(int type, ScanResult result) {
                        main.post(() -> {
                            if (generation != epoch || leScan != this || !"select".equals(phase) || result == null) return;
                            try {
                                ScanRecord record = result.getScanRecord();
                                boolean service = record != null && ((record.getServiceUuids() != null && record.getServiceUuids().contains(POP_SERVICE)) || record.getServiceData(POP_SERVICE) != null);
                                add(result.getDevice(), record == null ? null : record.getDeviceName(), true, service);
                            } catch (SecurityException e) { reset(denied(), true); }
                        });
                    }
                    @Override public void onScanFailed(int code) { main.post(() -> { if (leScan == this && generation == epoch) finishScan(true); }); }
                };
                scanner.startScan(null, new ScanSettings.Builder().setScanMode(ScanSettings.SCAN_MODE_BALANCED).build(), leScan);
            }
            scanDeadline = () -> finishScan(false);
            main.postDelayed(scanDeadline, 18000);
        } catch (SecurityException e) { reset(denied(), false); }
        catch (RuntimeException e) { TraceActivity.report(e); reset(unavailable(), false); }
    }
    private void finishScan(boolean failed) {
        stopScan();
        if (dialog != null && "select".equals(phase)) dialog.finishSearch(failed);
    }
    private void stopScan() {
        if (scanDeadline != null) { main.removeCallbacks(scanDeadline); scanDeadline = null; }
        if (classicScan != null) {
            try { host.unregisterReceiver(classicScan); } catch (IllegalArgumentException e) { TraceActivity.report(e); }
            classicScan = null;
            try { if (adapter != null && adapter.isDiscovering()) adapter.cancelDiscovery(); } catch (RuntimeException e) { TraceActivity.report(e); }
        }
        if (leScan != null) {
            try { BluetoothLeScanner scanner = adapter.getBluetoothLeScanner(); if (scanner != null) scanner.stopScan(leScan); }
            catch (RuntimeException e) { TraceActivity.report(e); }
            leScan = null;
        }
    }
    private void select(String address) {
        BluetoothDevice device = candidates.get(address);
        if (device == null || dialog == null || picker == null || !"select".equals(phase)) return;
        selectedName = dialog.nameOf(address);
        phase = "connecting";
        try {
            host.event("trace-radio", new JSONObject().put("type", "stage").put("seq", picker.seq).put("stage", phase), null);
        } catch (JSONException e) { TraceActivity.report(e); }
        stopScan();
        dialog.dismiss(); dialog = null;
        candidates.clear(); previousDeviceKey = null;
        final int epoch = generation;
        boolean classic = "classic".equals(mode);
        timer(classic ? 80000 : 55000, () -> reset(timedOut(), true));
        try {
            selectedKey = sourceKey(device);
            oldDevice=selectedKey==null ? null : new OldDevice(selectedKey,device.getAddress());
            if (classic) {
                preparing = new PlayConnection(host, adapter, device, SERIAL, main, streams, new PlayConnection.Listener() {
                    @Override public void ready(BluetoothSocket link, InputStream in, OutputStream out) {
                        if (generation != epoch || !"connecting".equals(phase)) { PlayConnection.close(link); return; }
                        preparing = null; socket = link; output = out;
                        connected(null, true);
                        if (generation == epoch) streams.execute(() -> readClassic(link, in, epoch));
                    }
                    @Override public void failed(PlayConnection.Failure reason) {
                        if (generation != epoch) return;
                        String error = reason == PlayConnection.Failure.PERMISSION ? denied() : reason == PlayConnection.Failure.TIMEOUT ? timedOut()
                                : reason == PlayConnection.Failure.PAIRING ? words("Pairing was not completed.", "Не удалось завершить сопряжение.", "No se completó el emparejamiento.") : offline();
                        reset(error, true);
                    }
                });
                preparing.start();
            } else {
                gatt = device.connectGatt(host, false, new GattEvents(epoch), BluetoothDevice.TRANSPORT_LE);
                if (gatt == null) reset(offline(), true);
            }
        } catch (RuntimeException e) { TraceActivity.report(e); reset(offline(), true); }
    }
    String legacySlot(JSONObject row) {
        OldDevice unit=oldDevice;
        JSONObject wire=row.optJSONObject("popWire"), pop=row.optJSONObject("pop");
        if (unit==null || !"connected".equals(phase) || wire==null || pop==null || !"POP".equals(row.opt("device")) || !unit.key.equals(row.opt("sensorKey"))) return null;
        Object record=wire.opt("recordId"),start=pop.opt("start_time");
        if (!JournalData.number(record,4294967295L) || ((Number)record).doubleValue()!=((Number)record).longValue()) return null;
        String time="undated";
        if (start!=null && start!=JSONObject.NULL) {
            if (!JournalData.number(start,253402300799999L) || ((Number)start).doubleValue()!=((Number)start).longValue()) return null;
            time=Long.toString(((Number)start).longValue());
        }
        // Recreate an old private key solely for this selected unit's local exclusion lookup.
        return "pop/ble/"+unit.address+"/"+((Number)record).longValue()+"/"+time;
    }
    private String sourceKey(BluetoothDevice device) {
        String address = device.getAddress();
        if (address == null || !BluetoothAdapter.checkBluetoothAddress(address) || "02:00:00:00:00:00".equals(address)) return null;
        try {
            byte[] secret;
            synchronized (SensorRadio.class) {
                String previous=history.getString("scope",null);
                if (previous == null) {
                    secret=new byte[32]; new java.security.SecureRandom().nextBytes(secret);
                    if (!history.edit().putString("scope",Base64.encodeToString(secret,Base64.NO_WRAP)).commit()) return null;
                } else secret=Base64.decode(previous,Base64.NO_WRAP);
            }
            javax.crypto.Mac mac=javax.crypto.Mac.getInstance("HmacSHA256");
            mac.init(new javax.crypto.spec.SecretKeySpec(secret,"HmacSHA256"));
            byte[] result=mac.doFinal(address.toUpperCase(Locale.ROOT).getBytes(java.nio.charset.StandardCharsets.US_ASCII));
            StringBuilder key=new StringBuilder("sensor-");
            for (byte b : result) key.append(Character.forDigit((b & 255) >>> 4,16)).append(Character.forDigit(b & 15,16));
            return key.toString();
        } catch (java.security.GeneralSecurityException | IllegalArgumentException e) { TraceActivity.report(e); return null; }
    }
    private void readClassic(BluetoothSocket link, InputStream in, int epoch) {
        try {
            byte[] buffer = new byte[8192];
            int n;
            while (generation == epoch && (n = in.read(buffer)) != -1) {
                if (n > 0 && !bytes(epoch, "classic", Arrays.copyOf(buffer, n))) return;
            }
        } catch (IOException | RuntimeException e) { if (generation == epoch) TraceActivity.report(e); }
        main.post(() -> { if (generation == epoch && socket == link) reset(offline(), true); });
    }
    private void connected(JSONArray services, boolean remember) {
        if (picker == null) return;
        clearTimer(); phase = "connected";
        SharedPreferences.Editor saved = history.edit().putLong("success", System.currentTimeMillis());
        if (remember) saved.putString("last-device-" + mode, selectedKey);
        saved.apply();
        try {
            JSONObject value = new JSONObject().put("name", selectedName).put("mode", mode).put("sensorKey", selectedKey == null ? JSONObject.NULL : selectedKey);
            if (services != null) value.put("services", services);
            Work req = picker; picker = null;
            reply(req, value, null);
        } catch (JSONException e) { TraceActivity.report(e); reset(offline(), true); }
    }
    private boolean bytes(int epoch, String channel, byte[] value) {
        if (epoch != generation || value == null || value.length == 0) return true;
        int size = bufferedBytes.addAndGet(value.length), count = bufferedEvents.incrementAndGet();
        if (size > 256*1024 || count > 128 || value.length > MAX_PACKET) {
            bufferedBytes.addAndGet(-value.length); bufferedEvents.decrementAndGet();
            main.post(() -> { if (epoch == generation) reset(JournalData.limit().getMessage(), true); });
            return false;
        }
        main.post(() -> {
            Runnable done = () -> { bufferedBytes.addAndGet(-value.length); bufferedEvents.decrementAndGet(); };
            if (epoch != generation || !"connected".equals(phase)) { done.run(); return; }
            try {
                host.event("trace-radio", new JSONObject().put("type", "bytes").put("channel", channel).put("base64", Base64.encodeToString(value, Base64.NO_WRAP)), done);
            } catch (JSONException e) { done.run(); TraceActivity.report(e); reset(offline(), true); }
        });
        return true;
    }

    private final class GattEvents extends BluetoothGattCallback {
        final int epoch;
        GattEvents(int epoch) { this.epoch = epoch; }
        private void run(BluetoothGatt link, Runnable fn) {
            main.post(() -> {
                if (generation != epoch || link != gatt) return;
                try { fn.run(); } catch (RuntimeException e) { TraceActivity.report(e); reset(offline(), true); }
            });
        }
        @Override public void onConnectionStateChange(BluetoothGatt link,int status,int state) {
            run(link, () -> {
                if (status != BluetoothGatt.GATT_SUCCESS || state == BluetoothProfile.STATE_DISCONNECTED) { reset(offline(), true); return; }
                if (state == BluetoothProfile.STATE_CONNECTED && "connecting".equals(phase)) {
                    phase = "services";
                    if (!link.discoverServices()) reset(offline(), true);
                }
            });
        }
        @Override public void onServicesDiscovered(BluetoothGatt link,int status) {
            run(link, () -> {
                if (!"services".equals(phase)) return;
                if (status != BluetoothGatt.GATT_SUCCESS) { reset(offline(), true); return; }
                try {
                    JSONArray services = new JSONArray(); int count = 0; boolean popService = false;
                    for (BluetoothGattService svc : link.getServices()) {
                        if (POP_SERVICE.getUuid().equals(svc.getUuid())) popService = true;
                        if (services.length() >= 128) throw JournalData.limit();
                        JSONArray chars = new JSONArray();
                        for (BluetoothGattCharacteristic c : svc.getCharacteristics()) {
                            if (++count > 768) throw JournalData.limit();
                            String id = c.getUuid().toString();
                            if (attrs.put(id,c) != null) ambiguous.add(id);
                            chars.put(new JSONObject().put("uuid", id).put("properties", c.getProperties()));
                        }
                        services.put(new JSONObject().put("uuid", svc.getUuid().toString()).put("characteristics", chars));
                    }
                    connected(services, popService);
                } catch (Exception e) { TraceActivity.report(e); reset(TraceActivity.message(e, offline()), true); }
            });
        }
        @Override public void onMtuChanged(BluetoothGatt link, int value, int status) {
            run(link, () -> {
                if (status == BluetoothGatt.GATT_SUCCESS) mtu = Math.max(23, Math.min(517, value));
                if (active == null || !"mtu".equals(active.stage)) return;
                if (status == BluetoothGatt.GATT_SUCCESS && active.bytes.length <= mtu-3) writeGatt(attrs.get(active.channel));
                else finish(null, unsupported());
            });
        }
        @Override public void onCharacteristicWrite(BluetoothGatt link,BluetoothGattCharacteristic c,int status) {
            run(link, () -> { if (matching(c, "write")) finish(null, status == BluetoothGatt.GATT_SUCCESS ? null : transferFailed()); });
        }
        @Override public void onDescriptorWrite(BluetoothGatt link,BluetoothGattDescriptor d,int status) {
            run(link, () -> {
                if (!CCCD.equals(d.getUuid()) || !matching(d.getCharacteristic(), "subscribe")) return;
                if (status == BluetoothGatt.GATT_SUCCESS) { subscriptions.add(active.channel); finish(null, null); }
                else { link.setCharacteristicNotification(d.getCharacteristic(), false); finish(null, transferFailed()); }
            });
        }
        @Override public void onCharacteristicChanged(BluetoothGatt link,BluetoothGattCharacteristic c,byte[] value) {
            bytes(epoch, c.getUuid().toString(), value.clone());
        }
        @Override public void onCharacteristicChanged(BluetoothGatt link,BluetoothGattCharacteristic c) {
            byte[] value = c.getValue(); if (value != null) bytes(epoch, c.getUuid().toString(), value.clone());
        }
        @Override public void onCharacteristicRead(BluetoothGatt link,BluetoothGattCharacteristic c,byte[] value,int status) { readReply(link, c, value, status); }
        @Override public void onCharacteristicRead(BluetoothGatt link,BluetoothGattCharacteristic c,int status) { readReply(link, c, c.getValue(), status); }
        private void readReply(BluetoothGatt link,BluetoothGattCharacteristic c,byte[] input,int status) {
            byte[] value = input == null || input.length > MAX_PACKET ? null : input.clone();
            run(link, () -> {
                if (!matching(c, "read")) return;
                if (status != BluetoothGatt.GATT_SUCCESS || value == null) { finish(null, transferFailed()); return; }
                try { finish(new JSONObject().put("base64", Base64.encodeToString(value, Base64.NO_WRAP)), null); }
                catch (JSONException e) { TraceActivity.report(e); finish(null, transferFailed()); }
            });
        }
        @Override public void onServiceChanged(BluetoothGatt link) { run(link, () -> reset(offline(), true)); }
    }

    private boolean matching(BluetoothGattCharacteristic c, String stage) {
        return active != null && stage.equals(active.stage) && attrs.get(active.channel) == c;
    }
    private void next() {
        if (active != null || queue.isEmpty()) return;
        active = queue.removeFirst();
        Work req = active;
        timer(15000, () -> reset(timedOut(), true));
        try {
            if ("classic".equals(mode)) {
                if (!"write".equals(req.op) || !"classic".equals(req.channel) || output == null) { finish(null, unsupported()); return; }
                final OutputStream out = output; final int epoch = generation;
                streams.execute(() -> {
                    try { out.write(req.bytes); out.flush(); main.post(() -> { if (generation == epoch && active == req) finish(null,null); }); }
                    catch (IOException | RuntimeException e) { main.post(() -> { if (generation == epoch) { TraceActivity.report(e); reset(offline(),true); } }); }
                });
                return;
            }
            BluetoothGattCharacteristic c = attrs.get(req.channel);
            if (gatt == null || c == null || ambiguous.contains(req.channel)) { finish(null, unsupported()); return; }
            int props = c.getProperties();
            if ("subscribe".equals(req.op)) {
                if (subscriptions.contains(req.channel)) { finish(null, null); return; }
                boolean notify = (props & BluetoothGattCharacteristic.PROPERTY_NOTIFY) != 0;
                boolean indicate = (props & BluetoothGattCharacteristic.PROPERTY_INDICATE) != 0;
                BluetoothGattDescriptor d = c.getDescriptor(CCCD);
                if ((!notify && !indicate) || d == null) { finish(null, unsupported()); return; }
                req.stage = "subscribe";
                byte[] setting = notify ? BluetoothGattDescriptor.ENABLE_NOTIFICATION_VALUE : BluetoothGattDescriptor.ENABLE_INDICATION_VALUE;
                if (!gatt.setCharacteristicNotification(c, true)) { finish(null, transferFailed()); return; }
                boolean sent = Build.VERSION.SDK_INT >= 33 ? gatt.writeDescriptor(d,setting) == BluetoothStatusCodes.SUCCESS : d.setValue(setting) && gatt.writeDescriptor(d);
                if (!sent) { gatt.setCharacteristicNotification(c,false); finish(null,transferFailed()); }
            } else if ("read".equals(req.op)) {
                req.stage = "read";
                if ((props & BluetoothGattCharacteristic.PROPERTY_READ) == 0) finish(null, unsupported());
                else if (!gatt.readCharacteristic(c)) finish(null, transferFailed());
            } else {
                if ((props & (BluetoothGattCharacteristic.PROPERTY_WRITE | BluetoothGattCharacteristic.PROPERTY_WRITE_NO_RESPONSE)) == 0 || req.bytes.length > 512) { finish(null,unsupported()); return; }
                if (req.bytes.length > mtu-3) {
                    req.stage = "mtu";
                    if (!gatt.requestMtu(Math.min(517, req.bytes.length+3))) finish(null,unsupported());
                } else writeGatt(c);
            }
        } catch (RuntimeException e) { TraceActivity.report(e); reset(offline(),true); }
    }
    private void writeGatt(BluetoothGattCharacteristic c) {
        active.stage = "write";
        int type = (c.getProperties() & BluetoothGattCharacteristic.PROPERTY_WRITE) != 0 ? BluetoothGattCharacteristic.WRITE_TYPE_DEFAULT : BluetoothGattCharacteristic.WRITE_TYPE_NO_RESPONSE;
        boolean sent;
        if (Build.VERSION.SDK_INT >= 33) sent = gatt.writeCharacteristic(c, active.bytes, type) == BluetoothStatusCodes.SUCCESS;
        else { c.setWriteType(type); sent = c.setValue(active.bytes) && gatt.writeCharacteristic(c); }
        if (!sent) finish(null, transferFailed());
    }
    private void finish(JSONObject extra,String error) {
        Work req = active; active = null; clearTimer();
        reply(req,extra,error); next();
    }
    private void reply(Work req, JSONObject detail, String error) {
        if (req == null) return;
        synchronized (pending) { if (!pending.remove(req.seq)) return; }
        try {
            JSONObject value = detail == null ? new JSONObject() : detail;
            value.put("type", "reply").put("seq", req.seq).put("ok", error == null);
            if (error != null) value.put("error", error);
            host.event("trace-radio", value, null);
        } catch (JSONException e) { TraceActivity.report(e); }
    }
    private void timer(long ms,Runnable task) {
        clearTimer();
        if (picker != null && "classic".equals(mode)) ms = Math.min(ms, Math.max(0, classicPickUntil - android.os.SystemClock.elapsedRealtime()));
        timeout=task; main.postDelayed(task, ms);
    }
    private void clearTimer() { if (timeout != null) { main.removeCallbacks(timeout); timeout=null; } }
    private void reset(String reason, boolean announce) {
        boolean had = !"idle".equals(phase);
        if (leaveDeadline!=null) { main.removeCallbacks(leaveDeadline); leaveDeadline=null; }
        Runnable resume=afterLeave; afterLeave=null;
        generation++; phase = "idle"; clearTimer(); stopScan();
        if (dialog != null) { dialog.setOnCancelListener(null); dialog.dismiss(); dialog=null; }
        candidates.clear(); previousDeviceKey = null;
        if (preparing != null) { preparing.cancel(); preparing = null; }
        if (socket != null) { PlayConnection.close(socket); socket=null; }
        output=null;
        if (gatt != null) {
            try { gatt.disconnect(); } catch (RuntimeException e) { TraceActivity.report(e); }
            try { gatt.close(); } catch (RuntimeException e) { TraceActivity.report(e); }
            gatt=null;
        }
        attrs.clear(); ambiguous.clear(); subscriptions.clear(); mtu=23; mode=null; selectedName=null; selectedKey=null; oldDevice=null;
        reply(picker,null,reason); picker=null;
        reply(active,null,reason); active=null;
        while (!queue.isEmpty()) reply(queue.removeFirst(),null,reason);
        if (had && announce) try { host.event("trace-radio", new JSONObject().put("type","closed").put("error",reason),null); }
        catch (JSONException e) { TraceActivity.report(e); }
        if (resume!=null && !destroyed) main.post(resume);
    }
    private void interruptForRecovery() {
        if (leaveDeadline!=null) return;
        leaveDeadline=()->reset(interrupted(),true);
        main.postDelayed(leaveDeadline,13500);
        try { host.event("trace-radio",new JSONObject().put("type","interrupt"),null); }
        catch (JSONException e) { TraceActivity.report(e); reset(interrupted(),true); }
    }
    boolean beforeBack(Runnable resume) {
        if (!"connected".equals(phase) || !"ble".equals(mode)) { lifecycle(); return false; }
        if (afterLeave!=null) { reset(interrupted(),true); return true; }
        afterLeave=resume;
        interruptForRecovery();
        return true;
    }
    void lifecycle() { if (!"idle".equals(phase)) reset(interrupted(),true); }
    void started() { if (preparing != null) preparing.resume(); }
    void stopped() {
        if (preparing != null && preparing.pauseForPairing()) return;
        if ("connected".equals(phase) && "ble".equals(mode)) interruptForRecovery();
        else if (!"permission".equals(phase) && !"enable".equals(phase)) lifecycle();
    }
    void destroy() { destroyed=true; reset(interrupted(),true); streams.shutdownNow(); }
    JSONObject diagnostics() throws JSONException {
        boolean have = granted();
        JSONObject out = new JSONObject().put("available",adapter != null).put("phase",phase).put("permissionGranted",have);
        JSONObject permissions = new JSONObject();
        for (String p : permissions()) permissions.put(p.substring(p.lastIndexOf('.')+1), host.checkSelfPermission(p) == PackageManager.PERMISSION_GRANTED);
        out.put("permissions", permissions);
        if (adapter != null && (Build.VERSION.SDK_INT < 31 || host.checkSelfPermission(Manifest.permission.BLUETOOTH_CONNECT) == PackageManager.PERMISSION_GRANTED)) {
            try { out.put("enabled", adapter.isEnabled()); } catch (SecurityException e) { out.put("enabled",JSONObject.NULL); }
        } else out.put("enabled",JSONObject.NULL);
        return out.put("lastAttempt", history.contains("attempt") ? history.getLong("attempt",0) : JSONObject.NULL)
                .put("lastSuccess", history.contains("success") ? history.getLong("success",0) : JSONObject.NULL);
    }
    private String words(String en,String ru,String es) { return host.uiWords(en,ru,es); }
    private String offline() { return words("The sensor connection closed.","Соединение с датчиком закрыто.","Se cerró la conexión con el sensor."); }
    private String busy() { return words("The sensor connection is busy.","Соединение с датчиком занято.","La conexión con el sensor está ocupada."); }
    private String unavailable() { return words("Bluetooth is unavailable.","Bluetooth недоступен.","Bluetooth no está disponible."); }
    private String denied() { return words("Bluetooth discovery permission was denied.","Нет разрешения на поиск устройств Bluetooth.","Se denegó el permiso para buscar dispositivos Bluetooth."); }
    private String interrupted() { return words("The activity left the sensor screen.","Экран работы с датчиком закрыт.","Se cerró la pantalla de conexión del sensor."); }
    private String timedOut() { return words("The sensor operation timed out.","Истекло время ожидания датчика.","Se agotó el tiempo de espera del sensor."); }
    private String cancelled() { return words("Cancelled.","Отменено.","Cancelado."); }
    private String unsupported() { return words("This operation is unavailable on the selected characteristic.","Эта операция недоступна для выбранной характеристики.","Esta operación no está disponible en la característica seleccionada."); }
    private String transferFailed() { return words("Bluetooth transfer failed.","Передача по Bluetooth не удалась.","Falló la transferencia Bluetooth."); }
}
