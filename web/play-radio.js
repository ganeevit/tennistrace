(function (root) {
  'use strict';

  const radio = root.TennisTraceRadio;
  const integrity = root.TennisTracePlayFormat;
  const prefix = [0x55,0xaa,0x55,0xaa];
  const empty = new Uint8Array(0);
  const accepted = Uint8Array.of(1);
  const fileLimit = 32 * 1024 * 1024;
  const classic = 'classic';
  function malformed(detail) {
    const problem = radio.error('protocol');
    if (detail) problem.detail = detail;
    return problem;
  }
  const view = bytes => new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);

  function indexBytes(index) {
    const result = new Uint8Array(4);
    view(result).setUint32(0,index,true);
    return result;
  }
  function same(a,b) { return a.length === b.length && a.every((byte,i) => byte === b[i]); }
  function active(ctx) {
    if (ctx.signal && ctx.signal.aborted) throw radio.error('cancelled');
  }
  async function send(ctx, op, payload = empty) {
    active(ctx);
    if (payload.length > 249) throw malformed();
    const message = new Uint8Array(6 + payload.length);
    message.set(prefix); message[4] = op; message[5] = payload.length; message.set(payload,6);
    await ctx.write(classic,message);
  }
  async function receive(ctx, op, ms = 10000) {
    const header = await ctx.read(classic,6,ms);
    if (!prefix.every((octet,i) => header[i] === octet) || header[4] !== op || header[5] > 249) throw malformed();
    return ctx.read(classic,header[5],ms);
  }
  async function positive(ctx, op, ms) {
    const answer = await receive(ctx,op,ms);
    if (answer.length !== 1) throw malformed();
    if (answer[0] !== 1) throw radio.error('refused');
  }
  async function command(ctx, op, payload, ms) {
    await send(ctx,op,payload); await positive(ctx,op,ms);
  }
  function nameOf(bytes) {
    let end = 0;
    while (end < 12 && bytes[end] !== 0) end++;
    while (end && bytes[end - 1] === 32) end--;
    let name = '';
    for (let i=0;i<end;i++) {
      if (bytes[i] < 32 || bytes[i] > 126) return null;
      name += String.fromCharCode(bytes[i]);
    }
    return name || null;
  }
  async function directorySize(ctx) {
    await command(ctx,0,empty);
    const count = await receive(ctx,1);
    if (count.length < 2) throw malformed();
    await send(ctx,1,accepted);
    return view(count).getUint16(0,true);
  }
  async function entry(ctx,index) {
    await command(ctx,2,indexBytes(index));
    const raw = await receive(ctx,3);
    if (raw.length < 12) throw malformed();
    const name = nameOf(raw);
    const sizeHint = raw.length >= 22 ? view(raw).getUint32(18,true) : null;
    await send(ctx,3,accepted);
    return {raw,name,sizeHint};
  }
  async function receiveFile(ctx,name,limit,progress,compare) {
    const header = await receive(ctx,4);
    if (header.length < 16) throw malformed('fileHeader');
    const actualName = nameOf(header);
    const size = view(header).getUint32(12,true);
    if (!actualName || actualName.toUpperCase() !== name.toUpperCase()) throw malformed('fileName');
    if (size > limit || size === 1) throw malformed('fileLength');
    if (compare && size !== compare.length) throw radio.error('directoryChanged');
    await send(ctx,4,accepted);
    const bytes = compare || new Uint8Array(size);
    if (progress) progress(0);
    let offset = 0, lastDecile = 0;
    while (offset < size) {
      const part = await receive(ctx,5);
      if (!part.length || part.length > size-offset) throw malformed('fileData');
      if (compare) {
        if (!same(part,compare.subarray(offset,offset+part.length))) throw radio.error('directoryChanged');
      } else bytes.set(part,offset);
      offset += part.length;
      await send(ctx,5,accepted);
      if (progress) {
        const decile = Math.floor(10 * offset / size);
        if (decile > lastDecile) { lastDecile = decile; progress(decile * 10); }
      }
    }
    return bytes;
  }
  async function download(ctx,index,name,progress,compare) {
    await command(ctx,7,indexBytes(index));
    return receiveFile(ctx,name,fileLimit,progress,compare);
  }
  async function unchanged(ctx,index,remaining,info) {
    if (await directorySize(ctx) !== remaining || !same(info.raw,(await entry(ctx,index)).raw)) throw radio.error('directoryChanged');
  }
  function calendarHeader(size) {
    const header = new Uint8Array(16);
    header.set(new TextEncoder().encode('UserPar.inf'));
    view(header).setUint32(12,size,true);
    return header;
  }

  function layout(bytes) {
    if (bytes.length === 30 && bytes[0] !== 0x55) return { clock:0, firmware:10, voltage:14 };
    if (bytes[0] !== 0x55 || bytes[2] !== 0) return null;
    if (bytes.length === 74 && bytes[1] === 2) return { clock:3, firmware:13, voltage:17 };
    if (bytes.length === 68 && bytes[1] === 3) return { clock:3, firmware:13, voltage:21 };
    return null;
  }
  function deviceCalendar(bytes, offset) {
    const h=bytes[offset], m=bytes[offset+1], s=bytes[offset+2];
    const day=bytes[offset+3], month=bytes[offset+4], year=2000+bytes[offset+5];
    if (year>2099 || h>23 || m>59 || s>59 || month<1 || month>12 || day<1 || day>31) return null;
    const civil = new Date(Date.UTC(year,month-1,day,h,m,s));
    if (civil.getUTCMonth() !== month-1 || civil.getUTCDate() !== day) return null;
    return { epoch:civil.getTime(), text:civil.toISOString().slice(0,19) };
  }
  function phoneCalendar(now) {
    const year = now.getFullYear();
    if (year<2000 || year>2099) throw radio.error('clockUnknown');
    const fields = [now.getHours(),now.getMinutes(),now.getSeconds(),now.getDate(),now.getMonth()+1,year-2000];
    return { fields, epoch:Date.UTC(year,now.getMonth(),now.getDate(),now.getHours(),now.getMinutes(),now.getSeconds()) };
  }
  async function settings(ctx) {
    await command(ctx,8,empty);
    const file = { bytes:await receiveFile(ctx,'UserPar.inf',249) };
    if (!integrity.validChecksum(file.bytes)) throw malformed();
    file.layout = layout(file.bytes);
    if (file.layout) {
      const schema = file.layout;
      file.clock = deviceCalendar(file.bytes,schema.clock);
      const versions = file.bytes.subarray(schema.firmware,schema.firmware+3);
      if (versions.some(n => n !== 0)) file.firmware = Array.from(versions).join('.');
      const voltage = view(file.bytes).getUint16(schema.voltage,true);
      if (voltage !== 0 && voltage !== 65535) file.batteryMv = voltage;
    }
    return file;
  }
  function clockStatus(file) {
    const status = { adjusted:false };
    if (file.firmware) status.firmware = file.firmware;
    if (file.batteryMv) status.batteryMv = file.batteryMv;
    if (file.clock) {
      status.deviceTime = file.clock.text;
      status.offsetSeconds = (file.clock.epoch-phoneCalendar(new Date()).epoch)/1000;
    } else status.clockWarning = 'clockUnknown';
    return status;
  }
  async function clock(ctx, action) {
    let details = {}, writeAccepted = false;
    if (action !== 'sync' && typeof ctx.stage === 'function') {
      try { ctx.stage('clock',{detail:'clockRead'}); } catch (_) { /* A status display is optional. */ }
    }
    try {
      const original = await settings(ctx);
      if (original.firmware) details.firmware = original.firmware;
      if (original.batteryMv) details.batteryMv = original.batteryMv;
      const before = clockStatus(original);
      if (action === 'clock' || !original.layout) return before;
      if (original.clock && Math.abs(before.offsetSeconds) <= 5) return before;

      const updated = original.bytes.slice();
      updated.set(phoneCalendar(new Date()).fields, original.layout.clock);
      view(updated).setUint16(updated.length-2,integrity.crc16(updated.subarray(0,-2)),true);
      await command(ctx,4,calendarHeader(updated.length));
      await command(ctx,5,updated);
      writeAccepted = true;
      const after = clockStatus(await settings(ctx));
      details = { ...details, ...after };
      if (!Number.isFinite(after.offsetSeconds) || Math.abs(after.offsetSeconds)>5) throw radio.error('clockUnverified');
      return { ...details, adjusted:true };
    } catch (reason) {
      active(ctx);
      const cause = radio.translatedError(reason);
      if (cause.code === 'cancelled') throw cause;
      const warning = writeAccepted ? 'clockUnverified' : 'clockUnknown';
      const failure = writeAccepted ? radio.error(warning) : cause;
      failure.stage = 'clock'; failure.detail = 'clockRead';
      failure.clockReading = { ...details, adjusted:false, clockWarning:warning };
      if (failure !== cause) failure.cause = cause;
      throw failure;
    }
  }

  function fullyCovered(rows, receipt) {
    if (!receipt || !receipt.durable || !rows.length || new Set(rows.map(s => s.id)).size !== rows.length) return false;
    const saved = new Set(receipt.savedIds || []), verified = new Set(receipt.verifiedRawIds || []);
    const deleted = new Set(receipt.deletedIds || []), verifiedDeleted = new Set(receipt.verifiedDeletedIds || []);
    return rows.every((row,index) => {
      if (!/^play-[a-f0-9]{64}$/.test(row.id)) return false;
      if (rows.length === 1) {
        if (row.checksumVerified !== true) return false;
      } else if (row.sourceChecksumVerified !== true || row.sourceFileIndex !== index || row.sourceFileCount !== rows.length ||
          !/^play-[a-f0-9]{64}$/.test(row.sourceFileId) || row.sourceFileId !== rows[0].sourceFileId) return false;
      return (saved.has(row.id) && verified.has(row.id)) || (deleted.has(row.id) && verifiedDeleted.has(row.id));
    });
  }
  async function sync(ctx) {
    const counts = { count:0, received:0, saved:0, unknownRemovals:0, newEntries:0, alreadyStored:0, previouslyDeleted:0, removed:0, retained:0, unserialized:0, classificationKnown:true };
    if (ctx.native) counts.idleRecordings = 0;
    let fileAtRisk = false, removalPending = false, removalAcknowledged = false;
    let total, ordinal;
    function stage(name,detail,percent) {
      counts.stage = name;
      if (detail) counts.detail = detail; else delete counts.detail;
      if (typeof ctx.stage === 'function') {
        const update = {};
        if (detail) update.detail = detail;
        if (ordinal !== undefined) { update.index = ordinal; update.total = total; }
        if (percent !== undefined) update.percent = percent;
        try { ctx.stage(name,update); } catch (_) { /* Optional display telemetry cannot interrupt a device command. */ }
      }
    }
    try {
      stage('clock','clockRead');
      let time, clockFailure;
      try { time = await clock(ctx,'sync'); }
      catch (reason) {
        if (!reason.clockReading) throw reason;
        time = reason.clockReading;
        clockFailure = reason.cause || reason;
      }
      Object.assign(counts,time,{clockAdjusted:time.adjusted});
      if (typeof ctx.observeClock === 'function') ctx.observeClock(time);
      active(ctx);
      if (clockFailure && ['disconnected','overflow'].includes(clockFailure.code)) throw clockFailure;
      stage('directory','directoryCount');
      total = await directorySize(ctx);
      counts.directoryChecked = true; counts.emptyDirectory = total === 0;
      let index = 0, remaining = total;
      const visitedNames = new Set();
      if (typeof ctx.progress === 'function') ctx.progress(0,total);
      for (ordinal=1; ordinal<=total; ordinal++) {
        stage('directory','directoryEntry');
        const info = await entry(ctx,index);
        if (!info.name || !/^LOG[A-Z0-9_-]*\.BIN$/i.test(info.name)) {
          if (!info.name && !info.sizeHint) { counts.unserialized++; counts.retained++; }
          index++; continue;
        }
        const key = info.name.toUpperCase(), repeated = visitedNames.has(key);
        visitedNames.add(key);
        fileAtRisk = true;
        stage('transfer','fileHeader');
        const progress = percent => {
          stage('transfer','fileData',percent);
          if (typeof ctx.progress === 'function') ctx.progress(ordinal-1,total,percent);
        };
        // Directory bytes are opaque identity hints. Only FILE_START declares the byte count.
        const bytes = await download(ctx,index,info.name,progress);
        if (!bytes.length) {
          counts.emptyTransfers = (counts.emptyTransfers || 0) + 1;
          counts.retained++; counts.unserialized++; fileAtRisk = false; index++; continue;
        }
        stage('transfer','checksum');
        if (!integrity.validChecksum(bytes)) throw malformed('checksum');
        let rows;
        try { rows = await root.readTennisPlaySessions(bytes,{requireChecksum:true}); }
        catch (error) { throw malformed(error && error.code === 'checksum' ? 'checksum' : 'unsupportedRecord'); }
        if (!rows.length) {
          counts.retained++; counts.unserialized++; fileAtRisk = false; index++; continue;
        }
        counts.received += rows.length; counts.count = counts.received;
        stage('save','saveReceipt');
        const idleCandidates = new Set();
        if (ctx.native) {
          for (const row of rows) {
            if (row.rowCount === 0 && (row.checksumVerified === true || row.sourceChecksumVerified === true)) { row.sensorIdle = true; idleCandidates.add(row.id); }
          }
        }
        const receipt = await ctx.save(rows);
        const savedIds = receipt.savedIds || [], newIds = receipt.newIds || [], existingIds = receipt.existingIds || [];
        // A pre-existing journal row may have been deliberately kept as a workout.
        const savedSet = new Set(savedIds), deleted = new Set(receipt.deletedIds || []);
        const idle = new Set((receipt.idleIds || newIds).filter(id => idleCandidates.has(id) && savedSet.has(id) && !deleted.has(id)));
        if (ctx.native) counts.idleRecordings += idle.size;
        counts.saved += savedIds.length;
        counts.newEntries += newIds.filter(id => !idle.has(id) && !deleted.has(id)).length;
        counts.alreadyStored += existingIds.filter(id => !idle.has(id) && !deleted.has(id)).length;
        counts.previouslyDeleted += deleted.size;
        counts.classificationKnown = counts.classificationKnown && receipt.classificationKnown === true;
        if (ctx.native && ctx.removeConfirmed && fullyCovered(rows,receipt)) {
          stage('cleanup','verifyDirectory');
          await unchanged(ctx,index,remaining,info);
          // Until the last slot is read, an unseen duplicate can have the same descriptor.
          // A familiar single entry must also agree with the archive time and FILE_START size.
          const knownMetadata = info.raw.length === 22 && info.sizeHint === bytes.length &&
            deviceCalendar(info.raw,12) && same(info.raw.subarray(12,18),bytes.subarray(51,57));
          if (ordinal < total || repeated || !knownMetadata) {
            stage('cleanup','verifyBytes');
            await download(ctx,index,info.name,null,bytes);
            stage('cleanup','verifyDirectory');
            await unchanged(ctx,index,remaining,info);
          }
          stage('cleanup','deleteFile');
          active(ctx);
          fileAtRisk = false; removalPending = true; removalAcknowledged = false;
          await command(ctx,6,indexBytes(index));
          removalAcknowledged = true;
          stage('cleanup','confirmDelete');
          if (await directorySize(ctx) !== remaining-1) throw radio.error('removalUnconfirmed');
          removalPending = false; remaining--; counts.removed++;
        } else {
          if (ctx.native && ctx.removeConfirmed) {
            const confirmed = new Set(receipt.verifiedDeletedIds || []);
            const reason = rows.some(row => deleted.has(row.id) && !confirmed.has(row.id)) ? 'unverifiedDeleted' : 'unverifiedCopies';
            counts[reason] = (counts[reason] || 0) + 1;
          }
          counts.retained++; fileAtRisk = false; index++;
        }
        if (typeof ctx.progress === 'function') ctx.progress(ordinal,total);
      }
      ordinal = undefined;
      counts.noNew = counts.unserialized === 0 && (counts.received === 0 || (counts.classificationKnown && counts.newEntries === 0));
      active(ctx);
      if (ctx.native && ctx.removeConfirmed) {
        stage('shutdown','shutdown');
        try { await command(ctx,11,Uint8Array.of(0x86,0xa4,0x79,0xf6,0x83,0x42),1800); }
        catch (reason) {
          active(ctx);
          if (radio.translatedError(reason).code === 'cancelled') throw reason;
          counts.shutdownUnconfirmed = true;
        }
      }
      stage('done');
      return counts;
    } catch (reason) {
      let problem = radio.translatedError(reason);
      if (fileAtRisk || (removalPending && !removalAcknowledged && problem.code === 'refused')) counts.retained++;
      if (removalPending && (removalAcknowledged || problem.code !== 'refused')) {
        counts.unknownRemovals++;
        problem = radio.error('removalUnconfirmed');
      }
      const wireDetail = reason && reason.detail;
      if (['fileHeader','fileName','fileLength','fileData','checksum','unsupportedRecord'].includes(wireDetail)) counts.detail = wireDetail;
      problem.stage = counts.stage; problem.detail = counts.detail; problem.counts = counts;
      throw problem;
    }
  }
  root.TennisTraceTransport.register('PLAY',{
    actions:['sync','clock','adjustClock'], canDelete:true,
    bluetoothServiceClassId:'00001101-0000-1000-8000-00805f9b34fb', serialOptions:{baudRate:9600},
    run(action,ctx) {
      if (action === 'sync') return sync(ctx);
      if (action === 'clock' || action === 'adjustClock') return clock(ctx,action);
      throw radio.error('unavailable');
    }
  });
})(typeof globalThis === 'undefined' ? window : globalThis);
