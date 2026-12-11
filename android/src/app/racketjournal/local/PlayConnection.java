package app.racketjournal.local;

import android.bluetooth.BluetoothAdapter;
import android.bluetooth.BluetoothDevice;
import android.bluetooth.BluetoothSocket;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.os.Build;
import android.os.Handler;
import android.os.SystemClock;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.UUID;
import java.util.concurrent.Executor;
import java.util.concurrent.atomic.AtomicInteger;

/** Prepares secure RFCOMM for an explicitly selected PLAY racket. Ownership ends before any protocol I/O. */
final class PlayConnection {
    enum Failure { OFFLINE, PAIRING, PERMISSION, TIMEOUT }
    interface Listener {
        void ready(BluetoothSocket link, InputStream in, OutputStream out);
        void failed(Failure reason);
    }
    private enum Stage { DISCOVERY, BOND, RETURN, SETTLE, SOCKET, RETRY }
    private static final int OPENING = 0, OPEN = 1, RETIRED = 2;
    private static final class Attempt {
        final BluetoothSocket link;
        final AtomicInteger state = new AtomicInteger(OPENING);
        Attempt(BluetoothSocket link) { this.link = link; }
    }
    private final Context host;
    private final BluetoothAdapter adapter;
    private final BluetoothDevice device;
    private final UUID service;
    private final Handler main;
    private final Executor streams;
    private final Listener listener;
    private Stage stage = Stage.DISCOVERY;
    private Attempt pending;
    private Runnable step;
    private boolean listening, background, ended;
    private int attempts;

    PlayConnection(Context host, BluetoothAdapter adapter, BluetoothDevice device, UUID service, Handler main, Executor streams, Listener listener) {
        this.host = host; this.adapter = adapter; this.device = device; this.service = service;
        this.main = main; this.streams = streams; this.listener = listener;
    }

    void start() {
        guarded(() -> {
            IntentFilter filter = new IntentFilter(BluetoothDevice.ACTION_BOND_STATE_CHANGED);
            if (Build.VERSION.SDK_INT >= 33) host.registerReceiver(bondEvents, filter, Context.RECEIVER_EXPORTED);
            else host.registerReceiver(bondEvents, filter);
            listening = true;
            afterDiscovery(this::prepareBond);
        });
    }
    private void afterDiscovery(Runnable next) {
        stage = Stage.DISCOVERY;
        if (!adapter.isDiscovering()) { next.run(); return; }
        adapter.cancelDiscovery();
        awaitIdle(SystemClock.elapsedRealtime() + 4500, next);
    }
    private void awaitIdle(long deadline, Runnable next) {
        if (!adapter.isDiscovering()) next.run();
        else if (SystemClock.elapsedRealtime() >= deadline) fail(Failure.TIMEOUT);
        else later(120, () -> awaitIdle(deadline, next));
    }
    private void prepareBond() {
        int state = device.getBondState();
        if (state == BluetoothDevice.BOND_BONDED) { dial(); return; }
        stage = Stage.BOND;
        if (state == BluetoothDevice.BOND_NONE && !device.createBond() && device.getBondState() == BluetoothDevice.BOND_NONE) {
            fail(Failure.PAIRING); return;
        }
        if (device.getBondState() == BluetoothDevice.BOND_BONDED) paired();
        else later(35000, () -> fail(Failure.TIMEOUT));
    }
    private final BroadcastReceiver bondEvents = new BroadcastReceiver() {
        @Override public void onReceive(Context context, Intent intent) {
            guarded(() -> {
                if (!BluetoothDevice.ACTION_BOND_STATE_CHANGED.equals(intent.getAction()) || !device.equals(intent.getParcelableExtra(BluetoothDevice.EXTRA_DEVICE))) return;
                int state = intent.getIntExtra(BluetoothDevice.EXTRA_BOND_STATE, -1);
                int before = intent.getIntExtra(BluetoothDevice.EXTRA_PREVIOUS_BOND_STATE, -1);
                if (state == BluetoothDevice.BOND_NONE && (stage != Stage.DISCOVERY || before == BluetoothDevice.BOND_BONDING || before == BluetoothDevice.BOND_BONDED)) fail(Failure.PAIRING);
                else if (stage == Stage.BOND && state == BluetoothDevice.BOND_BONDED) paired();
            });
        }
    };
    private void paired() {
        clearStep();
        if (background) { stage = Stage.RETURN; return; }
        stage = Stage.SETTLE;
        later(900, () -> afterDiscovery(this::dial));
    }
    // Android may put its pairing activity in front of ours. Only resume dialing once ours is visible again.
    boolean pauseForPairing() {
        if (ended || !(stage == Stage.BOND || stage == Stage.RETURN || stage == Stage.SETTLE)) return false;
        background = true;
        if (stage == Stage.SETTLE) { clearStep(); stage = Stage.RETURN; }
        return true;
    }
    void resume() { background = false; if (stage == Stage.RETURN) guarded(this::paired); }

    private void dial() {
        if (device.getBondState() != BluetoothDevice.BOND_BONDED) { fail(Failure.PAIRING); return; }
        stage = Stage.SOCKET;
        attempts++;
        final Attempt attempt;
        try { attempt = new Attempt(device.createRfcommSocketToServiceRecord(service)); }
        catch (IOException e) { TraceActivity.report(e); retryOrFail(Failure.OFFLINE); return; }
        pending = attempt;
        later(15000, () -> {
            if (pending != attempt) return;
            if (attempt.state.compareAndSet(OPENING, RETIRED)) {
                pending = null; close(attempt.link); retryOrFail(Failure.TIMEOUT);
            } else fail(Failure.TIMEOUT);
        });
        streams.execute(() -> open(attempt));
    }
    private void open(Attempt attempt) {
        try {
            attempt.link.connect();
        } catch (IOException | RuntimeException e) {
            main.post(() -> guarded(() -> {
                if (pending != attempt) return;
                TraceActivity.report(e);
                if (e instanceof IOException) {
                    pending = null; attempt.state.set(RETIRED); close(attempt.link); retryOrFail(Failure.OFFLINE);
                } else fail(e instanceof SecurityException ? Failure.PERMISSION : Failure.OFFLINE);
            }));
            return;
        }
        if (!attempt.state.compareAndSet(OPENING, OPEN)) { close(attempt.link); return; }
        try {
            InputStream in = attempt.link.getInputStream();
            OutputStream out = attempt.link.getOutputStream();
            main.post(() -> {
                if (ended || pending != attempt) { close(attempt.link); return; }
                pending = null; cancel();
                listener.ready(attempt.link, in, out);
            });
        } catch (IOException | RuntimeException e) {
            main.post(() -> guarded(() -> {
                if (pending != attempt) return;
                TraceActivity.report(e);
                fail(e instanceof SecurityException ? Failure.PERMISSION : Failure.OFFLINE);
            }));
        }
    }
    private void retryOrFail(Failure reason) {
        if (device.getBondState() != BluetoothDevice.BOND_BONDED) { fail(Failure.PAIRING); return; }
        if (attempts >= 2) { fail(reason); return; }
        stage = Stage.RETRY;
        later(900, () -> afterDiscovery(this::dial));
    }
    private void later(long delay, Runnable task) {
        clearStep();
        step = new Runnable() {
            @Override public void run() {
                if (step != this) return;
                step = null; guarded(task);
            }
        };
        main.postDelayed(step, delay);
    }
    private void guarded(Runnable task) {
        if (ended) return;
        try { task.run(); }
        catch (SecurityException e) { TraceActivity.report(e); fail(Failure.PERMISSION); }
        catch (RuntimeException e) { TraceActivity.report(e); fail(Failure.OFFLINE); }
    }
    private void clearStep() { if (step != null) { main.removeCallbacks(step); step = null; } }
    private void fail(Failure reason) { if (!ended) { cancel(); listener.failed(reason); } }
    void cancel() {
        if (ended) return;
        ended = true; clearStep();
        if (listening) {
            try { host.unregisterReceiver(bondEvents); } catch (IllegalArgumentException e) { TraceActivity.report(e); }
            listening = false;
        }
        if (pending != null) { pending.state.set(RETIRED); close(pending.link); pending = null; }
    }
    static void close(BluetoothSocket link) {
        try { link.close(); } catch (IOException | RuntimeException e) { TraceActivity.report(e); }
    }
}
