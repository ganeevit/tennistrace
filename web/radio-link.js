(function (root) {
  'use strict';

  const maxBytes = 2 * 1024 * 1024;
  const maxChunks = 16384;
  const ordinaryTimeout = 10000;
  let sequence = 0;

  class RadioError extends Error {
    constructor(code) { super(code); this.code = code; }
  }
  const error = code => new RadioError(code);
  function canonicalChannel(value) {
    if (value === 'classic') return value;
    const text = String(value).toLowerCase();
    if (/^[0-9a-f]{4}$/.test(text)) return '0000' + text + '-0000-1000-8000-00805f9b34fb';
    if (/^[0-9a-f]{8}$/.test(text)) return text + '-0000-1000-8000-00805f9b34fb';
    if (/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(text)) return text;
    throw error('protocol');
  }
  function copyBytes(input) {
    if (!ArrayBuffer.isView(input)) throw error('protocol');
    return new Uint8Array(new Uint8Array(input.buffer, input.byteOffset, input.byteLength));
  }
  function toBase64(bytes) {
    let binary = '';
    for (let i = 0; i < bytes.length; i += 8192) binary += String.fromCharCode.apply(null, bytes.subarray(i, i + 8192));
    return root.btoa(binary);
  }
  function fromBase64(encoded) {
    if (typeof encoded !== 'string' || encoded.length > Math.ceil(maxBytes / 3) * 4) throw error('overflow');
    let binary;
    try { binary = root.atob(encoded); } catch (_) { throw error('protocol'); }
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return bytes;
  }
  function translatedError(problem) {
    if (problem instanceof RadioError) return problem;
    const message = typeof problem === 'string' ? problem : [problem && problem.name, problem && problem.message].filter(Boolean).join(' ');
    if (/notfound|abort|cancel|отмен|left the sensor screen|экран работы с датчиком закрыт|cerró la pantalla de conexión/i.test(message)) return error('cancelled');
    if (/permission|notallowed|security|denied|нет разрешения|denegó el permiso/i.test(message)) return error('permission');
    if (/timeout|timed out|истекло время ожидания|agotó el tiempo de espera/i.test(message)) return error('timeout');
    if (/disconnect|closed|networkerror|соединение с датчиком закрыто|cerró la conexión con el sensor/i.test(message)) return error('disconnected');
    if (/\bbusy\b|соединение с датчиком занято|con el sensor está ocupada/i.test(message)) return error('busy');
    if (/unavailable|недоступ|no está disponible/i.test(message)) return error('unavailable');
    return error('connection');
  }
  function waitFor(promise, signal, milliseconds = ordinaryTimeout) {
    return new Promise((resolve, reject) => {
      let settled = false;
      let timer;
      function finish(callback, value) {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        if (signal) signal.removeEventListener('abort', abort);
        callback(value);
      }
      function abort() { finish(reject, error('cancelled')); }
      Promise.resolve(promise).then(value => finish(resolve, value), problem => finish(reject, translatedError(problem)));
      if (signal && signal.aborted) { abort(); return; }
      if (signal) signal.addEventListener('abort', abort, { once: true });
      timer = setTimeout(() => finish(reject, error('timeout')), milliseconds);
    });
  }

  async function browserSensorKey(id) {
    if (typeof id !== 'string' || !id || !root.crypto || !root.crypto.subtle) return null;
    try {
      const slot = 'tennis-trace-radio-salt-v1';
      let salt = root.localStorage.getItem(slot);
      const hex = bytes => Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
      if (!/^[a-f0-9]{64}$/.test(salt || '')) {
        salt = hex(root.crypto.getRandomValues(new Uint8Array(32)));
        root.localStorage.setItem(slot, salt);
      }
      const digest = await root.crypto.subtle.digest('SHA-256', new TextEncoder().encode(salt + '|POP|' + id));
      return 'sensor-' + hex(new Uint8Array(digest));
    } catch (_) { return null; }
  }

  class Inbox {
    constructor() {
      this.lanes = new Map();
      this.size = 0;
      this.chunkCount = 0;
      this.arrival = 0;
      this.failure = null;
    }
    lane(channel) {
      let lane = this.lanes.get(channel);
      if (!lane) {
        if (this.lanes.size >= 32) throw error('overflow');
        lane = { channel, chunks: [], first: 0, offset: 0, size: 0, pending: null };
        this.lanes.set(channel, lane);
      }
      return lane;
    }
    fail(reason) {
      if (this.failure) return;
      this.failure = reason;
      for (const lane of this.lanes.values()) {
        if (lane.pending) lane.pending.finish(false, reason);
      }
      this.lanes.clear();
      this.size = this.chunkCount = 0;
    }
    push(channel, bytes) {
      if (this.failure || !bytes.length) return;
      if (this.size + bytes.length > maxBytes || this.chunkCount >= maxChunks) { this.fail(error('overflow')); return; }
      try {
        const lane = this.lane(canonicalChannel(channel));
        lane.chunks.push({ bytes: copyBytes(bytes), order: ++this.arrival });
        lane.size += bytes.length;
        this.size += bytes.length;
        this.chunkCount++;
        this.flush(lane);
      } catch (reason) { this.fail(reason); }
    }
    flush(lane) {
      const request = lane.pending;
      if (!request) return;
      if (request.tagged) {
        let earliest = null;
        for (const candidate of request.lanes) {
          if (candidate.size && (!earliest || candidate.chunks[candidate.first].order < earliest.chunks[earliest.first].order)) earliest = candidate;
        }
        if (!earliest) return;
        lane = earliest;
      }
      if (!lane.size) return;
      const length = request.count === null ? lane.chunks[lane.first].bytes.length - lane.offset : request.count;
      if (lane.size < length) return;
      const out = new Uint8Array(length);
      let used = 0;
      while (used < length) {
        const chunk = lane.chunks[lane.first].bytes;
        const take = Math.min(length - used, chunk.length - lane.offset);
        out.set(chunk.subarray(lane.offset, lane.offset + take), used);
        lane.offset += take;
        used += take;
        if (lane.offset === chunk.length) {
          lane.chunks[lane.first++] = null;
          lane.offset = 0;
          this.chunkCount--;
        }
      }
      if (lane.first === lane.chunks.length || (lane.first >= 64 && lane.first * 2 > lane.chunks.length)) {
        lane.chunks = lane.chunks.slice(lane.first);
        lane.first = 0;
      }
      lane.size -= length;
      this.size -= length;
      request.finish(true, request.tagged ? { channel:lane.channel, bytes:out } : out);
    }
    read(channel, count, signal, timeout) { return this.wait([channel], count, signal, timeout, false); }
    nextPacket(channels, signal, timeout) { return this.wait(channels, null, signal, timeout, true); }
    wait(channels, count, signal, timeout = ordinaryTimeout, tagged) {
      if (this.failure) return Promise.reject(this.failure);
      if (signal && signal.aborted) return Promise.reject(error('cancelled'));
      if (count !== null && (!Number.isSafeInteger(count) || count < 0 || count > maxBytes)) return Promise.reject(error('protocol'));
      if (count === 0) return Promise.resolve(new Uint8Array(0));
      if (!Array.isArray(channels) || !channels.length || channels.length > 32) return Promise.reject(error('protocol'));
      const lanes = [...new Set(channels.map(canonicalChannel))].map(channel => this.lane(channel));
      if (lanes.some(lane => lane.pending)) return Promise.reject(error('busy'));
      return new Promise((resolve, reject) => {
        let timer, settled = false;
        const abort = () => finish(false, error('cancelled'));
        function finish(ok, result) {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          if (signal) signal.removeEventListener('abort', abort);
          for (const lane of lanes) lane.pending = null;
          if (ok) resolve(result); else reject(result);
        }
        const request = { count, finish, tagged, lanes };
        for (const lane of lanes) lane.pending = request;
        if (signal) signal.addEventListener('abort', abort, { once: true });
        timer = setTimeout(() => finish(false, error('timeout')), timeout);
        this.flush(lanes[0]);
      });
    }
  }

  class Link {
    constructor() {
      this.inbox = new Inbox();
      this.connected = false;
      this.closed = false;
      this.services = [];
      this.sensorKey = null;
      this.tail = Promise.resolve();
    }
    enqueue(operation, signal) {
      const actual = this.tail.then(() => {
        if (signal && signal.aborted) throw error('cancelled');
        if (!this.connected || this.closed) throw error('disconnected');
        return waitFor(operation(), null, ordinaryTimeout);
      });
      this.tail = actual.catch(() => {});
      return waitFor(actual, signal, ordinaryTimeout + 1500);
    }
    write(channel, input, signal) {
      const bytes = copyBytes(input);
      if (!bytes.length || bytes.length > maxBytes) return Promise.reject(error('protocol'));
      const name = canonicalChannel(channel);
      return this.enqueue(() => this.sendBytes(name, bytes), signal);
    }
    subscribe(channel, signal) {
      const name = canonicalChannel(channel);
      return this.enqueue(() => this.enableNotifications(name), signal);
    }
    read(channel, count, signal, timeout) { return this.inbox.read(channel, count, signal, timeout); }
    nextPacket(channels, signal, timeout) { return this.inbox.nextPacket(channels, signal, timeout); }
    disconnected(reason) {
      this.connected = false;
      this.inbox.fail(reason || error('disconnected'));
    }
  }

  class NativeLink extends Link {
    constructor(mode) {
      super();
      this.mode = mode;
      this.native = true;
      this.pending = new Map();
      this.onEvent = event => this.receive(event.detail);
      root.addEventListener('trace-radio', this.onEvent);
    }
    receive(detail) {
      if (!detail || typeof detail !== 'object') return;
      if (detail.type === 'reply') {
        const request = this.pending.get(detail.seq);
        if (request) request.finish(detail.ok === true, detail);
      } else if (detail.type === 'stage' && detail.stage === 'connecting') {
        const request = this.pending.get(detail.seq);
        if (!this.closed && request && request.op === 'pick' && this.onStage) this.onStage(detail.stage);
      } else if (detail.type === 'bytes') {
        try { this.inbox.push(detail.channel, fromBase64(detail.base64)); }
        catch (reason) { this.inbox.fail(reason); }
      } else if (detail.type === 'interrupt') {
        if (typeof this.onInterrupt === 'function') this.onInterrupt();
      } else if (detail.type === 'closed') {
        this.disconnected();
        for (const request of this.pending.values()) {
          if (request.op !== 'close') request.finish(false, { error: 'disconnected' });
        }
      }
    }
    request(op, fields, timeout = ordinaryTimeout) {
      if (this.closed && op !== 'close') return Promise.reject(error('disconnected'));
      if (this.pending.size >= 16) return Promise.reject(error('busy'));
      const seq = ++sequence;
      return new Promise((resolve, reject) => {
        const finish = (ok, reply) => {
          if (!this.pending.delete(seq)) return;
          clearTimeout(timer);
          if (ok) resolve(reply); else reject(translatedError(new Error(String(reply.error || 'connection'))));
        };
        const timer = setTimeout(() => finish(false, { error: 'timeout' }), timeout);
        this.pending.set(seq, { op, finish });
        try {
          const ack = JSON.parse(root.TennisJournal.radio(JSON.stringify({ seq, op, ...fields })));
          if (!ack || ack.ok !== true) finish(false, ack || {});
        } catch (cause) { finish(false, { error: String(cause) }); }
      });
    }
    async open(spec, signal) {
      const timeout = this.mode === 'classic' ? 185000 : 90000;
      const reply = await waitFor(this.request('pick', { mode: this.mode }, timeout), signal, timeout + 1000);
      if (this.closed) throw error('cancelled');
      this.sensorKey = typeof reply.sensorKey === 'string' && /^sensor-[a-f0-9]{64}$/.test(reply.sensorKey) ? reply.sensorKey : null;
      this.services = Array.isArray(reply.services) ? reply.services : [];
      this.connected = true;
    }
    sendBytes(channel, bytes) { return this.request('write', { channel, base64: toBase64(bytes) }); }
    enableNotifications(characteristic) { return this.request('subscribe', { characteristic }); }
    async close() {
      if (this.closed) return;
      this.closed = true;
      try { await this.request('close', {}, 4000); }
      finally {
        root.removeEventListener('trace-radio', this.onEvent);
        this.disconnected();
        for (const request of this.pending.values()) request.finish(false, { error: 'disconnected' });
      }
    }
  }

  class SerialLink extends Link {
    async open(spec, signal) {
      const serial = root.navigator.serial;
      const service = spec.bluetoothServiceClassId;
      const options = service ? { filters:[{bluetoothServiceClassId:service}], allowedBluetoothServiceClassIds:[service] } : {};
      const port = await waitFor(serial.requestPort(options), signal, 90000);
      if (this.closed) throw error('cancelled');
      this.port = port;
      if (this.onStage) this.onStage('connecting');
      const opening = port.open(spec.serialOptions);
      opening.then(() => { if (this.closed) port.close().catch(() => {}); }, () => {});
      await waitFor(opening, signal, 15000);
      if (this.closed) throw error('cancelled');
      if (!port.readable || !port.writable) throw error('connection');
      this.reader = port.readable.getReader();
      this.writer = port.writable.getWriter();
      this.connected = true;
      this.pump = this.receive();
    }
    async receive() {
      try {
        while (!this.closed) {
          const { value, done } = await this.reader.read();
          if (done) break;
          if (value) this.inbox.push('classic', value);
          if (this.inbox.failure) break;
        }
      } catch (_) { /* A closed serial port ends this read loop. */ }
      finally { this.disconnected(this.inbox.failure); }
    }
    sendBytes(channel, bytes) {
      if (channel !== 'classic') throw error('protocol');
      return this.writer.write(bytes);
    }
    enableNotifications() { throw error('protocol'); }
    async close() {
      if (this.closed) return;
      this.closed = true;
      this.disconnected();
      if (this.reader) {
        try { await waitFor(this.reader.cancel(), null, 2000); } catch (_) {}
        try { this.reader.releaseLock(); } catch (_) {}
      }
      if (this.writer) { try { this.writer.releaseLock(); } catch (_) {} }
      if (this.port) { try { await waitFor(this.port.close(), null, 3000); } catch (_) {} }
    }
  }

  const propertyNames = ['broadcast', 'read', 'writeWithoutResponse', 'write', 'notify', 'indicate', 'authenticatedSignedWrites', 'reliableWrite'];
  class BleLink extends Link {
    constructor() { super(); this.chars = new Map(); this.subscriptions = new Map(); this.onDrop = () => this.disconnected(); }
    async open(spec, signal) {
      const services = (spec.services || []).map(canonicalChannel);
      if (!services.length) throw error('unavailable');
      const device = await waitFor(root.navigator.bluetooth.requestDevice({ acceptAllDevices: true, optionalServices: services }), signal, 90000);
      if (this.closed) throw error('cancelled');
      this.device = device;
      if (this.onStage) this.onStage('connecting');
      this.sensorKey = await browserSensorKey(device.id);
      if (this.closed || (signal && signal.aborted)) throw error('cancelled');
      if (!device.gatt) throw error('connection');
      device.addEventListener('gattserverdisconnected', this.onDrop);
      const connecting = device.gatt.connect();
      connecting.then(server => { if (this.closed) server.disconnect(); }, () => {});
      const server = await waitFor(connecting, signal, 15000);
      if (this.closed) throw error('cancelled');
      this.connected = true;
      const found = await waitFor(server.getPrimaryServices(), signal);
      for (const service of found) {
        const uuid = canonicalChannel(service.uuid);
        if (!services.includes(uuid)) continue;
        const chars = await waitFor(service.getCharacteristics(), signal);
        const info = { uuid, characteristics: [] };
        for (const characteristic of chars) {
          const uuid = canonicalChannel(characteristic.uuid);
          if (this.chars.has(uuid)) continue;
          this.chars.set(uuid, characteristic);
          let properties = 0;
          propertyNames.forEach((name, bit) => { if (characteristic.properties[name]) properties |= 1 << bit; });
          info.characteristics.push({ uuid, properties });
        }
        this.services.push(info);
      }
    }
    async enableNotifications(uuid) {
      if (this.subscriptions.has(uuid)) return;
      const characteristic = this.chars.get(uuid);
      if (!characteristic || !(characteristic.properties.notify || characteristic.properties.indicate)) throw error('protocol');
      const onData = event => {
        try { this.inbox.push(uuid, copyBytes(event.target.value)); }
        catch (reason) { this.inbox.fail(reason); }
      };
      characteristic.addEventListener('characteristicvaluechanged', onData);
      this.subscriptions.set(uuid, onData);
      try { await characteristic.startNotifications(); }
      catch (reason) { characteristic.removeEventListener('characteristicvaluechanged', onData); this.subscriptions.delete(uuid); throw reason; }
    }
    sendBytes(uuid, bytes) {
      const characteristic = this.chars.get(uuid);
      if (!characteristic || !(characteristic.properties.write || characteristic.properties.writeWithoutResponse)) throw error('protocol');
      if (characteristic.properties.write && characteristic.writeValueWithResponse) return characteristic.writeValueWithResponse(bytes);
      if (characteristic.properties.writeWithoutResponse && characteristic.writeValueWithoutResponse) return characteristic.writeValueWithoutResponse(bytes);
      return characteristic.writeValue(bytes);
    }
    async close() {
      if (this.closed) return;
      this.closed = true;
      for (const [uuid, listener] of this.subscriptions) this.chars.get(uuid).removeEventListener('characteristicvaluechanged', listener);
      this.subscriptions.clear();
      if (this.device) {
        this.device.removeEventListener('gattserverdisconnected', this.onDrop);
        if (this.device.gatt && this.device.gatt.connected) this.device.gatt.disconnect();
      }
      this.disconnected();
    }
  }

  function mode(device) {
    if (root.TennisJournal && typeof root.TennisJournal.radio === 'function') return 'native';
    if (device === 'PLAY' && root.navigator && root.navigator.serial && typeof root.navigator.serial.requestPort === 'function') return 'serial';
    if (device === 'POP' && root.navigator && root.navigator.bluetooth && typeof root.navigator.bluetooth.requestDevice === 'function') return 'ble';
    return null;
  }
  function create(device) {
    const transport = mode(device);
    if (transport === 'native') return new NativeLink(device === 'POP' ? 'ble' : 'classic');
    if (transport === 'serial') return new SerialLink();
    if (transport === 'ble') return new BleLink();
    throw error('unavailable');
  }
  root.TennisTraceRadio = { create, mode, error, translatedError, waitFor, toBase64, fromBase64, canonicalChannel };
})(typeof globalThis === 'undefined' ? window : globalThis);
