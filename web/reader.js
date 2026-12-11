(function (root) {
  'use strict';

  const headerSize = 61;
  const rowSize = 13;
  const fixedSize = headerSize + 2;
  const kinds = {
    2: 'serve', 3: 'forehand', 4: 'backhand', 5: 'smash',
    6: 'dropShot', 7: 'dropShot', 8: 'volley', 9: 'volley'
  };
  const zones = { 2: 'right', 4: 'handle', 6: 'center', 7: 'left', 9: 'head' };
  const spinStyles = ['flat', 'topspin', 'slice'];
  const recognizedKinds = new Set(Object.values(kinds));

  function crc16(bytes) {
    let value = 0x1d0f;
    for (let i = 0; i < bytes.length; i++) {
      value ^= bytes[i] << 8;
      for (let bit = 0; bit < 8; bit++) {
        value = ((value << 1) ^ ((value & 0x8000) ? 0x1021 : 0)) & 0xffff;
      }
    }
    return value;
  }

  function base64(bytes) {
    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
    const pieces = [];
    let part = '';
    for (let i = 0; i < bytes.length; i += 3) {
      const a = bytes[i];
      const b = i + 1 < bytes.length ? bytes[i + 1] : 0;
      const c = i + 2 < bytes.length ? bytes[i + 2] : 0;
      part += alphabet[a >>> 2] + alphabet[((a & 3) << 4) | (b >>> 4)];
      part += i + 1 < bytes.length ? alphabet[((b & 15) << 2) | (c >>> 6)] : '=';
      part += i + 2 < bytes.length ? alphabet[c & 63] : '=';
      if (part.length === 8192) {
        pieces.push(part);
        part = '';
      }
    }
    pieces.push(part);
    return pieces.join('');
  }

  function hex(bytes) {
    const digits = '0123456789abcdef';
    let text = '';
    for (let i = 0; i < bytes.length; i++) {
      text += digits[bytes[i] >>> 4] + digits[bytes[i] & 15];
    }
    return text;
  }

  // FNV-1a modulo 2^64, with two exact unsigned words for older local WebViews.
  function historicEventHash(bytes) {
    let hi = 0xcbf29ce4, lo = 0x84222325;
    for (const byte of bytes) {
      lo = (lo ^ byte) >>> 0;
      const lower = lo * 435;
      hi = (hi * 435 + Math.floor(lower / 0x100000000) + ((lo << 8) >>> 0)) >>> 0;
      lo = lower >>> 0;
    }
    return hi ? hi.toString(16) + lo.toString(16).padStart(8,'0') : lo.toString(16);
  }

  // SHA-256 round constants and initial state as specified in FIPS 180-4.
  const roundConstants = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
  ];

  function rotateRight(word, places) {
    return (word >>> places) | (word << (32 - places));
  }

  function softwareSha256(bytes) {
    const state = new Uint32Array([
      0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
      0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19
    ]);
    const paddedLength = Math.ceil((bytes.length + 9) / 64) * 64;
    const padded = new Uint8Array(paddedLength);
    padded.set(bytes);
    padded[bytes.length] = 0x80;
    const input = new DataView(padded.buffer);
    input.setUint32(paddedLength - 8, Math.floor(bytes.length / 0x20000000));
    input.setUint32(paddedLength - 4, bytes.length * 8);

    const words = new Uint32Array(64);
    for (let offset = 0; offset < paddedLength; offset += 64) {
      for (let i = 0; i < 16; i++) words[i] = input.getUint32(offset + i * 4);
      for (let i = 16; i < 64; i++) {
        const x = words[i - 15];
        const y = words[i - 2];
        const low = rotateRight(x, 7) ^ rotateRight(x, 18) ^ (x >>> 3);
        const high = rotateRight(y, 17) ^ rotateRight(y, 19) ^ (y >>> 10);
        words[i] = words[i - 16] + low + words[i - 7] + high;
      }

      let [a, b, c, d, e, f, g, h] = state;
      for (let i = 0; i < 64; i++) {
        const choose = (e & f) ^ (~e & g);
        const majority = (a & b) ^ (a & c) ^ (b & c);
        const top = rotateRight(e, 6) ^ rotateRight(e, 11) ^ rotateRight(e, 25);
        const bottom = rotateRight(a, 2) ^ rotateRight(a, 13) ^ rotateRight(a, 22);
        const first = (h + top + choose + roundConstants[i] + words[i]) >>> 0;
        const second = (bottom + majority) >>> 0;
        h = g;
        g = f;
        f = e;
        e = (d + first) >>> 0;
        d = c;
        c = b;
        b = a;
        a = (first + second) >>> 0;
      }
      state[0] += a;
      state[1] += b;
      state[2] += c;
      state[3] += d;
      state[4] += e;
      state[5] += f;
      state[6] += g;
      state[7] += h;
    }
    const digest = new Uint8Array(32);
    const output = new DataView(digest.buffer);
    for (let i = 0; i < state.length; i++) output.setUint32(i * 4, state[i]);
    return digest;
  }

  async function fileId(bytes) {
    try {
      if (root.crypto && root.crypto.subtle) {
        const digest = await root.crypto.subtle.digest('SHA-256', bytes);
        return 'play-' + hex(new Uint8Array(digest));
      }
    } catch (error) {
      // A file origin may expose WebCrypto but deny a digest request.
    }
    return 'play-' + hex(softwareSha256(bytes));
  }

  function readStamp(bytes) {
    return {
      hour: bytes[51], minute: bytes[52], second: bytes[53],
      day: bytes[54], month: bytes[55], year: 2000 + bytes[56]
    };
  }

  function localStart(stamp, keepReset = false) {
    const { year, month, day, hour, minute, second } = stamp;
    const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
    const monthDays = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    if (month < 1 || month > 12 || day < 1 || day > monthDays[month - 1] ||
        hour > 23 || minute > 59 || second > 59) return null;
    if (!keepReset && year === 2012 && month === 9 && day === 1) return null;
    const pair = value => String(value).padStart(2, '0');
    return `${year}-${pair(month)}-${pair(day)}T${pair(hour)}:${pair(minute)}:${pair(second)}`;
  }

  function unsigned(value, max) {
    return Number.isInteger(value) && value >= 0 && value <= max;
  }

  function projectEvents(length, eventAt, seconds) {
    const strokes = [], markers = [], unknownEvents = [];
    let previousAt = null, previousIndex = -1, latest = -1;
    for (let i = 0; i < length; i++) {
      const source = eventAt(i), code = source.stroke_code, at = source.elapsed_s;
      const rowIndex = unsigned(source.ordinal, Number.MAX_SAFE_INTEGER) && source.ordinal > 0 ? source.ordinal - 1 : i;
      const event = {rowIndex};
      if (unsigned(at, 65535)) event.at = at;
      if (unsigned(code, 255)) event.kindCode = code;
      const validTime = unsigned(at,65535) && (!Number.isFinite(seconds) || at<=seconds) && at>=latest;
      if (validTime) latest=at; else if (unsigned(at,65535)) event.timeTrusted=false;
      if (!unsigned(code, 255) || !kinds[code]) {
        (code === 10 ? markers : unknownEvents).push(event);
        previousAt = null;
      } else {
        const estimated = code === 2 && validTime && rowIndex === previousIndex + 1 && previousAt !== null && at >= previousAt && at - previousAt <= 3;
        const kind = estimated ? 'smash' : kinds[code];
        event.kind = kind;
        if (code===6 || code===8) event.side='forehand';
        if (code===7 || code===9) event.side='backhand';
        if (estimated) event.kindEstimated = true;
        if (unsigned(source.impact_zone,255)) {
          event.impactCode = source.impact_zone;
          if (zones[event.impactCode]) event.zone = zones[event.impactCode];
        }
        if (unsigned(source.spin_type,255)) {
          event.spinCode = source.spin_type;
          if (spinStyles[event.spinCode]) event.spin = spinStyles[event.spinCode];
        }
        if (unsigned(source.spin_percent,100)) event.spinPct = source.spin_percent;
        if (unsigned(source.speed_percent,100)) event.powerPct = source.speed_percent;
        if (Number.isFinite(source.speed_kmh) && source.speed_kmh > 0 && source.speed_kmh <= 65535) {
          event.sourceSpeedKmh = source.speed_kmh;
          if (kind === 'serve') event.speedKmh = source.speed_kmh;
        }
        if (unsigned(source.spin_rpm,65535) && source.spin_rpm > 0) event.spinRpm = source.spin_rpm;
        strokes.push(event);
        previousAt = validTime ? at : null;
      }
      previousIndex = rowIndex;
    }
    return {rowCount:length, shots:strokes.length, strokes, markerCount:markers.length, markers, unknownCount:unknownEvents.length, unknownEvents};
  }

  function snapshot(input, limit, minimum = headerSize) {
    if (!ArrayBuffer.isView(input) || Object.prototype.toString.call(input) !== '[object Uint8Array]') throw new TypeError('Expected PLAY bytes as Uint8Array');
    if (input.byteLength < minimum || input.byteLength > limit) throw new Error('Unsupported PLAY file size');
    const bytes = new Uint8Array(input);
    if (bytes[0] !== 0x55 || bytes[1] !== 2 || bytes[2] !== 0) throw new Error('Unsupported PLAY recording family');
    return bytes;
  }
  function validChecksum(bytes) {
    const end = bytes.length - 2;
    return end >= 0 && (bytes[end] | bytes[end + 1] << 8) === crc16(bytes.subarray(0, end));
  }
  function checksumFailure() {
    const problem = new Error('Invalid PLAY checksum');
    problem.code = 'checksum';
    return problem;
  }
  function inspectMember(bytes, allowMissing, verifiedContainer) {
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const rowCount = view.getUint16(59, true);
    const expected = fixedSize + rowSize * rowCount;
    const hasTrailer = bytes.length === expected;
    if (!hasTrailer && (!allowMissing || bytes.length !== expected - 2)) throw new Error('PLAY row count disagrees with file length');
    const checksumVerified = hasTrailer && validChecksum(bytes);
    if (hasTrailer && !checksumVerified && !verifiedContainer) throw checksumFailure();
    const seconds = view.getUint16(57, true);
    const events = projectEvents(rowCount, i => {
      const p = headerSize + i * rowSize;
      return {elapsed_s:view.getUint16(p,true), stroke_code:bytes[p+2], impact_zone:bytes[p+3], spin_type:bytes[p+4],
        spin_percent:bytes[p+5], speed_percent:bytes[p+6], speed_kmh:view.getUint16(p+7,true), spin_rpm:view.getUint16(p+11,true)};
    }, seconds);
    const localStamp = readStamp(bytes);
    const result = Object.assign({device:'PLAY',started:localStart(localStamp),localStamp,seconds,checksumVerified},events);
    const originalDate = localStart(localStamp,true);
    if ((checksumVerified || verifiedContainer) && originalDate) {
      const rows = bytes.subarray(headerSize,headerSize+rowSize*rowCount);
      result.legacyIdentity = 'play:' + hex(bytes.subarray(0,50)) + '/' +
        [originalDate,bytes[50],seconds,rowCount,historicEventHash(rows)].join(':');
    }
    return result;
  }

  async function decodeMember(bytes, allowMissing, verifiedContainer) {
    const result = inspectMember(bytes, allowMissing, verifiedContainer);
    result.id = await fileId(bytes);
    result.raw = base64(bytes);
    return result;
  }

  async function readTennisPlay(input) {
    return decodeMember(snapshot(input, fixedSize + rowSize * 65535), false);
  }

  async function readTennisPlaySessions(input, options = {}) {
    const bytes = snapshot(input, 32 * 1024 * 1024, 50);
    if (bytes.length <= 51 && options.requireChecksum === true && validChecksum(bytes)) return [];
    if (bytes.length < headerSize) throw new Error('Unsupported PLAY file size');
    const view = new DataView(bytes.buffer);
    const ranges = [];
    let position = 50;
    let finalHasTrailer = false;
    while (position < bytes.length) {
      if (ranges.length >= 4096 || bytes.length - position < 11) throw new Error('Unsupported PLAY directory of records');
      const rows = view.getUint16(position + 9, true);
      const payloadEnd = position + 11 + rowSize * rows;
      const available = bytes.length - payloadEnd;
      if (available < 0 || available === 1 || (available === 0 && options.requireChecksum === true)) throw new Error('Truncated PLAY record');
      finalHasTrailer = available >= 2;
      const end = payloadEnd + (finalHasTrailer ? 2 : 0);
      ranges.push([position, end]);
      position = end;
    }
    if (!ranges.length) throw new Error('Missing PLAY record');
    if (ranges.length === 1) return [await decodeMember(bytes, options.requireChecksum !== true)];

    // A compound's final trailer can cover the entire physical file. Its extracted members
    // keep their original trailers and hashes even when those trailers do not seal a standalone file.
    const sourceChecksumVerified = finalHasTrailer && validChecksum(bytes);
    if (options.requireChecksum === true && !sourceChecksumVerified) throw checksumFailure();
    const groupId = await fileId(bytes);
    const sessions = [];
    for (const [begin, end] of ranges) {
      const member = new Uint8Array(50 + end - begin);
      member.set(bytes.subarray(0, 50));
      member.set(bytes.subarray(begin, end), 50);
      const session = await decodeMember(member, options.requireChecksum !== true, sourceChecksumVerified);
      session.sourceFileId = groupId;
      session.sourceFileIndex = sessions.length;
      session.sourceFileCount = ranges.length;
      session.sourceFileOffset = begin;
      session.sourceChecksumVerified = sourceChecksumVerified;
      sessions.push(session);
    }
    // Exact input is kept once per compound. Member raw bytes and file positions
    // also preserve the constituent recordings independently for journal exports.
    sessions[0].sourceRaw = base64(bytes);
    return sessions;
  }

  function object(value) { return value !== null && typeof value === 'object' && !Array.isArray(value); }
  function sameValue(a,b) {
    if (a === b) return true;
    if (!a || !b || typeof a !== 'object' || typeof b !== 'object' || Array.isArray(a) !== Array.isArray(b)) return false;
    const keys = Object.keys(a);
    return keys.length === Object.keys(b).length && keys.every(k => Object.prototype.hasOwnProperty.call(b,k) && sameValue(a[k],b[k]));
  }
  function alias(row, names) {
    for (const name of names) if (typeof row[name] === 'number') return row[name];
  }
  function recordedSpeedKmh(stroke) {
    for (const key of ['speed_kmh','sourceSpeedKmh','speedKmh']) {
      const value = stroke[key];
      if (Number.isFinite(value) && value >= 0 && value <= 65535) return value > 0 ? value : null;
    }
    return null;
  }
  function historicEvent(row, i) {
    row = object(row) ? row : {};
    return {ordinal:unsigned(row.rowIndex,Number.MAX_SAFE_INTEGER) ? row.rowIndex+1 : row.ordinal,
      elapsed_s:alias(row,['elapsed_s','at']), stroke_code:alias(row,['stroke_code','kindCode','strokeCode','kind']),
      impact_zone:alias(row,['impact_zone','impactCode','zone']), spin_type:alias(row,['spin_type','spinCode','spin']),
      spin_percent:alias(row,['spin_percent','spinPct']), speed_percent:alias(row,['speed_percent','powerPct']),
      speed_kmh:recordedSpeedKmh(row), spin_rpm:alias(row,['spin_rpm','spinRpm','rpm'])};
  }
  function eventsFromRecords(records, seconds) {
    const fields = records.map(historicEvent);
    if (fields.every(s => unsigned(s.ordinal,Number.MAX_SAFE_INTEGER) && s.ordinal > 0)) {
      fields.sort((a,b) => a.ordinal-b.ordinal);
      if (fields.some((s,i) => i>0 && s.ordinal === fields[i-1].ordinal)) return null;
    }
    return projectEvents(fields.length,i => fields[i],seconds);
  }
  function decodedText(text) {
    if (typeof text !== 'string' || text.length > 2 * 1024 * 1024) return null;
    try {
      const binary = root.atob(text), bytes = new Uint8Array(binary.length);
      for (let i=0;i<bytes.length;i++) bytes[i] = binary.charCodeAt(i);
      return snapshot(bytes,fixedSize+rowSize*65535);
    } catch (_) { return null; }
  }
  const playProjectionKeys = new Set(['at','kind','kindCode','kindEstimated','side','timeTrusted','zone','impactCode','spin','spinCode','spinPct','powerPct','speedKmh','sourceSpeedKmh','spinRpm','rowIndex','ordinal','session_id','elapsed_s','stroke_code','strokeCode','impact_zone','spin_type','spin_percent','speed_percent','speed_kmh','pitch_raw','roll_raw','spin_rpm']);
  function keepEventExtras(projected, previous) {
    if (!Array.isArray(previous) || !previous.length) return;
    const indexed = new Map();
    previous.forEach((s,i) => {
      if (!object(s)) return;
      if (unsigned(s.rowIndex,Number.MAX_SAFE_INTEGER)) indexed.set(s.rowIndex,s);
      else if (previous.length === projected.rowCount) indexed.set(i,s);
    });
    for (const s of projected.strokes) {
      const old = indexed.get(s.rowIndex);
      if (!old || old.at !== undefined && s.at !== old.at) continue;
      if (s.spinCode === undefined && old.kind === s.kind) {
        const code = alias(old,['spinCode','spin_type','spin']);
        if (unsigned(code,255)) {
          s.spinCode = code;
          if (spinStyles[code]) s.spin = spinStyles[code];
        } else if (spinStyles.includes(old.spin) || old.spin === 'withSpin') s.spin = old.spin;
      }
      for (const k of Object.keys(old)) {
        if (!playProjectionKeys.has(k) && !['__proto__','constructor','prototype'].includes(k)) s[k] = old[k];
      }
    }
  }
  // Some normalized backups retain the spin byte on just a few shots. Each byte
  // belongs to its own stroke, even when there is too little evidence to rebuild the session.
  function indexedEvents(records) {
    const indexed=new Map();
    for (const record of records) {
      if (!object(record)) continue;
      const event=historicEvent(record);
      if (unsigned(event.ordinal,Number.MAX_SAFE_INTEGER) && event.ordinal>0) {
        indexed.set(event.ordinal,indexed.has(event.ordinal)?null:event);
      }
    }
    return indexed;
  }
  function repairPartialSpin(row,records) {
    if (!Array.isArray(row.strokes)) return null;
    const archived=records && indexedEvents(records), prior=archived && indexedEvents(row.strokes);
    let changed = false;
    const strokes = row.strokes.map(stroke => {
      if (!object(stroke)) return stroke;
      const event=historicEvent(stroke), kindCode=event.stroke_code;
      const kind=kindCode===undefined ? stroke.kind : kinds[kindCode];
      if (!recognizedKinds.has(kind)) return stroke;
      let code=event.spin_type;
      const source=prior && prior.get(event.ordinal) && archived.get(event.ordinal);
      if (source && unsigned(source.spin_type,255) &&
          (kindCode===undefined ? kinds[source.stroke_code]===kind : source.stroke_code===kindCode) &&
          (event.elapsed_s===undefined || source.elapsed_s===undefined || event.elapsed_s===source.elapsed_s)) code=source.spin_type;
      if (!unsigned(code,255) || stroke.spinCode === code && stroke.spin === spinStyles[code]) return stroke;
      const fixed = Object.assign({},stroke,{spinCode:code});
      if (spinStyles[code]) fixed.spin = spinStyles[code];
      else delete fixed.spin;
      changed = true;
      return fixed;
    });
    return changed ? {strokes} : null;
  }

  function playUpdate(row) {
    const archives = Array.isArray(row.legacyRecords) ? row.legacyRecords.filter(r => object(r) && object(r.session) && String(r.session.source).toLowerCase() === 'play') : [];
    const digestId = /^play-([0-9a-f]{64})$/.exec(row.id), expected = digestId ? digestId[1] : null;
    const candidates = [];
    if (typeof row.raw === 'string') candidates.push([row.raw,null]);
    for (const record of archives) {
      const tag = record.session.play_log;
      if (object(tag) && tag.encoding === 'base64' && typeof tag.data === 'string' && tag.data !== row.raw) candidates.push([tag.data,tag.sha256]);
    }
    for (const [encoded,archiveDigest] of candidates) {
      const bytes = decodedText(encoded);
      if (!bytes) continue;
      let measured;
      try { measured = inspectMember(bytes,true); } catch (_) { continue; }
      const digest = hex(softwareSha256(bytes));
      if ((expected && expected !== digest) || (archiveDigest && archiveDigest !== digest)) continue;
      if (!measured.checksumVerified && !expected && archiveDigest!==digest && row.playSourceId!=='play-'+digest) continue;
      const originalDate=localStart(measured.localStamp,true);
      const explicitDate=(Array.isArray(row.journalEditedFields) && row.journalEditedFields.includes('started')) ||
        [row.annotation,row.legacyAnnotation].some(v=>object(v) && Object.prototype.hasOwnProperty.call(v,'started'));
      if (explicitDate || row.started && row.started!==originalDate) delete measured.started;
      delete measured.device;
      if (row.raw == null) measured.raw = encoded;
      if (!expected && (!row.raw || encoded===row.raw)) measured.playSourceId = 'play-'+digest;
      keepEventExtras(measured,row.strokes);
      return measured;
    }
    const record = archives.find(r => !r.ambiguousStrokeOwner && Array.isArray(r.play_strokes) &&
      (!expected || !object(r.session.play_log) || !r.session.play_log.sha256 || r.session.play_log.sha256===expected));
    let rows = record && record.play_strokes;
    if (!rows && Array.isArray(row.legacyPlayEvents)) rows=row.legacyPlayEvents;
    if (!rows && object(row.legacyBrowser)) rows = row.legacyBrowser.play_strokes;
    if (!Array.isArray(rows) && Array.isArray(row.strokes) && row.strokes.some(s => object(s) &&
      (typeof s.stroke_code==='number' || typeof s.strokeCode==='number' || typeof s.kind==='number' || typeof s.kindCode==='number' && !s.kind)) &&
      !row.strokes.some(s => object(s) && typeof s.kind==='string' && alias(s,['kindCode','stroke_code','strokeCode'])===undefined)) rows=row.strokes;
    if (!Array.isArray(rows) && Array.isArray(row.strokes) && row.strokes.length && row.strokes.every(s => object(s) && unsigned(s.kindCode,255) && unsigned(s.rowIndex,Number.MAX_SAFE_INTEGER) && (!s.zone || unsigned(s.impactCode,255)) && (!s.spin || unsigned(s.spinCode,255)))) {
      const events=row.strokes.concat(Array.isArray(row.markers)?row.markers:[],Array.isArray(row.unknownEvents)?row.unknownEvents:[]);
      if (events.every(e=>object(e) && unsigned(e.kindCode,255) && unsigned(e.rowIndex,Number.MAX_SAFE_INTEGER)) &&
          new Set(events.map(e=>e.rowIndex)).size===events.length &&
          (!Number.isSafeInteger(row.rowCount)||row.rowCount===events.length) &&
          (!Number.isSafeInteger(row.shots)||row.shots===row.strokes.length)) rows=events;
    }
    if (!Array.isArray(rows) || !rows.length && !(record && record.session.stroke_count===0)) return repairPartialSpin(row);
    const seconds=Number.isFinite(row.seconds)?row.seconds:record && record.session.duration_s;
    const measured=eventsFromRecords(rows,seconds);
    const priorShots=Array.isArray(row.strokes)?row.strokes.filter(s=>object(s)&&recognizedKinds.has(s.kind)).length:0;
    if (measured && (rows.length<row.rowCount || rows.length<row.shots || measured.shots<priorShots)) {
      if (priorShots) return repairPartialSpin(row,rows);
      const partial={strokes:measured.strokes};
      if (measured.markers.length && !Array.isArray(row.markers)) partial.markers=measured.markers;
      if (measured.unknownEvents.length && !Array.isArray(row.unknownEvents)) partial.unknownEvents=measured.unknownEvents;
      if (rows===row.strokes && !row.legacyPlayEvents) partial.legacyPlayEvents=rows;
      return partial;
    }
    if (measured && !Number.isFinite(row.seconds) && Number.isFinite(seconds)) measured.seconds=seconds;
    if (measured) keepEventExtras(measured,row.strokes);
    if (measured && rows===row.strokes && !row.legacyPlayEvents) measured.legacyPlayEvents=rows;
    return measured || repairPartialSpin(row);
  }
  function parsedObject(value) {
    if (typeof value !== 'string') return value;
    try { return JSON.parse(value); } catch (_) { return null; }
  }
  function popUpdate(row) {
    if (row.journalEntryType==='challenge') return null;
    let source=parsedObject(row.pop);
    if (!source && Array.isArray(row.legacyRecords)) {
      const record=row.legacyRecords.find(r=>object(r) && (object(r.activity) || object(r.session)&&r.session.source==='pop'));
      if (record) source=record.activity || parsedObject(record.session.pop_json);
    }
    const motions=Array.isArray(source)?source:object(source)?parsedObject(source.motions || source.strokes):null;
    if (!Array.isArray(motions) || !motions.length) return null;
    const prior=Array.isArray(row.strokes)?row.strokes:[];
    const live=object(row.popWire), result=live?prior.slice():[];
    const positions=new Map();
    if(live) prior.forEach((p,i)=>{if(object(p)&&typeof p.motionId==='string') positions.set(p.motionId,positions.has(p.motionId)?-1:i);});
    motions.forEach((m,i)=>{
      if (!object(m)) return;
      let position=i;
      if(live){
        if(typeof m.id==='string' && positions.has(m.id))position=positions.get(m.id);
        else if(prior.length!==motions.length || !object(prior[i]) || prior[i].kind!==(m.shot||m.kind))return;
        if(position<0)return;
      }
      const old=live||prior.length===motions.length?prior[position]:null;
      const stroke=object(old)?Object.assign({},old):{};
      const kind=String(m.shot || m.kind || m.stroke_type || m.stroke || '').toLowerCase();
      const names={forehand:'forehand',backhand:'backhand',serve:'serve',volley:'volley',smash:'smash',dropshot:'dropShot'};
      if (Object.prototype.hasOwnProperty.call(names,kind)) stroke.kind=names[kind];
      const spins={FLAT:'flat',LIFTED:'topspin',SLICED:'slice',TOPSPIN:'topspin',SLICE:'slice',WITHSPIN:'withSpin'};
      const spin=String(m.spin || m.spin_type || '').toUpperCase();
      if (Object.prototype.hasOwnProperty.call(spins,spin)) stroke.spin=spins[spin];
      const kmh=alias(m,['racketSpeedKmh','racket_speed_kmh']),mps=alias(m,['racketSpeedMps','speed']);
      if (Number.isFinite(mps) && mps>=0) stroke.racketSpeedMps=mps;
      if (Number.isFinite(kmh) && kmh>=0) stroke.racketSpeedKmh=kmh;
      else if(Number.isFinite(mps) && mps>=0)stroke.racketSpeedKmh=mps*3.6;
      for (const k of ['at','powerPct','spinPct','spinRpm','smoothness','intensity','movementScore','effect']) {
        const v=k==='at'?alias(m,['at','elapsed_s']):k==='effect'?alias(m,['effectSpeed','effect']):m[k];
        if (Number.isFinite(v) && (k==='effect' || v>=0) && (!['powerPct','spinPct'].includes(k) || v<=100)) stroke[k]=v;
      }
      const velocity=Number.isFinite(mps)?mps:Number.isFinite(kmh)?kmh/3.6:null;
      const effect=alias(m,['effectSpeed','effect']);
      if (['forehand','backhand','serve'].includes(kind) && Number.isFinite(velocity) && velocity>=0 && Number.isFinite(effect) && Number.isFinite(m.smoothness) && m.smoothness>=0) {
        stroke.movementScore=Math.round(100*(Math.min(1,velocity/40)+Math.min(1,Math.abs(effect)/10)+Math.min(1,m.smoothness/10))/3);
      } else delete stroke.movementScore;
      if(live)result[position]=stroke;else result.push(stroke);
    });
    const fields={strokes:result};
    if (!row.pop && object(source)) fields.pop=source;
    if (row.shots==null && object(source) && unsigned(source.total_shot_count,Number.MAX_SAFE_INTEGER)) fields.shots=source.total_shot_count;
    return fields;
  }
  function repairJournalSession(row) {
    if (!object(row)) return row;
    const fields=row.device==='PLAY'?playUpdate(row):row.device==='POP'?popUpdate(row):null;
    if (!fields || Object.keys(fields).every(k=>sameValue(row[k],fields[k]))) return row;
    return Object.assign({},row,fields);
  }

  root.repairTennisJournalSession = repairJournalSession;
  root.TennisTracePlayFormat = Object.freeze({ crc16, validChecksum, recordedSpeedKmh });
  root.readTennisPlay = readTennisPlay;
  root.readTennisPlaySessions = readTennisPlaySessions;
})(typeof globalThis === 'undefined' ? window : globalThis);
