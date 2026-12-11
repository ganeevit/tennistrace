(function (global) {
  'use strict';

  const uuid = n => `${n}000000-0000-0000-0000-000000000080`;
  const service = uuid('01'), lane2 = uuid('02'), lane3 = uuid('03'), control = uuid('04');
  const channels = [control, lane2, lane3];
  const directoryArgs = [0x0d, 1, 3, 0, 0x40];
  const starts = { autonomous: [4, 0x40, 3, 1, 1], live: [4, 4, 3, 1, 1] };
  const names = [null, 'forehand', 'backhand', 'serve', 'smash', 'volley'];
  const spins = [null, 'flat', 'topspin', 'slice'];
  const scoreSpin = { flat: 'FLAT', topspin: 'LIFTED', slice: 'SLICED' };
  const byte = items => Uint8Array.from(items);
  const u16 = (b, i) => b[i] | b[i + 1] << 8;
  const u32 = (b, i) => (b[i] | b[i+1] << 8 | b[i+2] << 16 | b[i+3] << 24) >>> 0;
  const equal = (a,b) => a.length === b.length && a.every((v,i) => v === b[i]);
  const problem = name => global.TennisTraceRadio.error(name);
  const acceptable = (v, nonnegative) => Number.isFinite(v) && (!nonnegative || v >= 0);
  function encoded(bytes) {
    let binary = '';
    for (let i=0; i<bytes.length; i+=8192) binary += String.fromCharCode(...bytes.subarray(i,i+8192));
    return btoa(binary);
  }
  async function digest(bytes) {
    if (!global.crypto || !global.crypto.subtle) throw problem('unavailable');
    const out = new Uint8Array(await global.crypto.subtle.digest('SHA-256',bytes));
    return Array.from(out,x => x.toString(16).padStart(2,'0')).join('');
  }
  function utc(b,offset=0,stored=false) {
    if (b.length < offset+9) return null;
    const ms=u16(b,offset), sec=stored ? b[offset+2]&127 : b[offset+2];
    const min=b[offset+3], hour=b[offset+4], day=b[offset+5], mon=b[offset+6], year=u16(b,offset+7);
    if (year<2000 || year>2099 || mon<1 || mon>12 || day<1 || day>31 || hour>23 || min>59 || sec>59 || ms>999) return null;
    const value=Date.UTC(year,mon-1,day,hour,min,sec,ms), d=new Date(value);
    return d.getUTCMonth()===mon-1 && d.getUTCDate()===day ? value : null;
  }
  function clockArgs(time) {
    const d=new Date(time), ms=d.getUTCMilliseconds(), year=d.getUTCFullYear();
    if (year<2000 || year>2099) throw problem('verification');
    return [ms&255,ms>>>8,d.getUTCSeconds(),d.getUTCMinutes(),d.getUTCHours(),d.getUTCDate(),d.getUTCMonth()+1,year&255,year>>>8];
  }
  function deviceState(b) {
    if (b.length < 11) throw problem('protocol');
    const tennis = (b[3]&127) === 4, freeBlocks=u16(b,6);
    return { idle:b[0]===0, autonomous:b[0]===2 && b[1]===0x40 && tennis,
      live:b[0]===2 && b[1]===4 && tennis, running:b[2]!==0, busy:b[10]!==0,
      battery:u16(b,4)<=100 ? u16(b,4) : null, freeKiB:freeBlocks===65535 ? null : freeBlocks*4 };
  }
  function metadata(data) {
    if (data.length<18) throw problem('protocol');
    return { raw:data.slice(), id:u32(data,0), key:data.slice(0,4), marker:data[4], start:utc(data,7,true),
      tennis:data[5]===3, owned:data[6]===0x40 && (data[9]&128)===0, sectors:u16(data,16) };
  }

  class Wire {
    constructor(ctx) { this.ctx=ctx; this.seq=0; this.epoch=0; this.ambiguities=0; this.recent=new Map(); this.sink=null; this.pendingCommand=false; }
    async consume(maxWait) {
      const p=await this.ctx.nextPacket(channels,maxWait);
      if (!p || !(p.bytes instanceof Uint8Array)) throw problem('protocol');
      const b=p.bytes;
      if (p.channel===lane2 || p.channel===lane3) {
        if (this.sink) this.sink.data(p.channel===lane2?2:3,b);
        return null;
      }
      if (p.channel!==control || b.length<2) throw problem('protocol');
      const seq=b[0]&127, op=b[1], value=b.slice(2);
      if (!(b[0]&128)) return {seq,op,value};
      aborted(this.ctx);
      await this.ctx.write(control,byte([seq,op]));
      const old=this.recent.get(seq);
      if (old && this.epoch-old.when<96 && old.op===op && equal(old.value,value)) return null;
      if (old && this.epoch-old.when<64 && this.sink) this.sink.warn('sequence');
      this.recent.set(seq,{when:++this.epoch,op,value});
      if (this.sink) this.sink.notice(op,value);
      return null;
    }
    async command(op,args,response) {
      aborted(this.ctx);
      const seq=this.seq=this.seq%127+1;
      this.pendingCommand=true;
      await this.ctx.write(control,byte([128|seq,op,...args]));
      const deadline=Date.now()+12000;
      while (Date.now()<deadline) {
        const reply=await this.consume(Math.max(1,deadline-Date.now()));
        if (!reply) continue;
        if (reply.seq!==seq) { this.ambiguities++; if (this.sink) this.sink.unmatched(reply); continue; }
        this.pendingCommand=false;
        if (reply.op!==response) {
          const failure=problem('refused');
          failure.replyReceived=true;
          throw failure;
        }
        return reply.value;
      }
      throw problem('protocol');
    }
    async status() { return deviceState(await this.command(0x0a,[],4)); }
  }

  class Motions {
    constructor(issue,accept) { this.issue=issue; this.accept=accept; this.open=null; this.seen=new Map(); this.total=0; }
    fragment(b) {
      if (!b.length) { this.issue('fragment'); return; }
      const type=b[0]&127, last=!!(b[0]&128);
      if (type===0) {
        if (this.open) this.issue('unfinished-motion');
        this.open=null;
        if (b.length<12 || b[2]!==3 || b[11]<1) { this.issue('motion-start'); return; }
        this.open={start:u32(b,3),duration:u32(b,7),expected:b[11],pieces:[],measure:{}};
      }
      const m=this.open;
      if (!m) { this.issue('orphan-fragment'); return; }
      m.pieces.push(b.slice());
      const view=new DataView(b.buffer,b.byteOffset,b.byteLength), a=m.measure;
      const numeric=(key,v,positive=false) => { if (acceptable(v,positive) && (key!=='smoothness' || v>=0)) a[key]=v; };
      const packed=v => { if (names[v&15]) a.kind=names[v&15]; if (spins[v>>>4]) a.spin=spins[v>>>4]; };
      if (type===47 && b.length>=9) {
        numeric('speed',u16(b,3)/1000,true); numeric('smoothness',b[5]/2); packed(b[6]); numeric('effect',view.getInt16(7,true)/1000);
      } else if ((type===45 || type===40) && b.length>=18) {
        if (type===45) numeric('speed',view.getFloat32(9,true),true);
        numeric('smoothness',view.getFloat32(13,true)); packed(b[17]);
      } else if ((type===42 || type===46 || type===43) && b.length>=17) {
        if (type===43) numeric('speed',view.getFloat32(13,true),true);
        else numeric('effect',view.getFloat32(13,true));
      } else if (type!==0) this.issue('unclassified-fragment');
      if (m.pieces.length>m.expected || (last && m.pieces.length!==m.expected) || (!last && m.pieces.length===m.expected)) {
        this.issue('fragment-count'); this.open=null; return;
      }
      if (!last) return;
      this.open=null;
      const key=m.start+'/'+m.duration, signature=m.pieces.map(encoded).join('.');
      if (this.seen.has(key)) { if (this.seen.get(key)!==signature) this.issue('motion-collision'); return; }
      if (this.seen.size>=100000) throw problem('protocol');
      this.seen.set(key,signature); this.total++;
      if (!a.kind) this.issue('unclassified-motion');
      this.accept(Object.assign({id:key,startTick:m.start,durationTicks:m.duration,fragmentCount:m.expected},a),m.pieces);
    }
  }
  function stroke(m) {
    const p={motionId:m.id,startTick:m.startTick,durationTicks:m.durationTicks};
    for (const k of ['kind','spin','smoothness','effect']) if (m[k]!==undefined) p[k]=m[k];
    if (m.speed!==undefined) { p.racketSpeedMps=m.speed; p.racketSpeedKmh=m.speed*3.6; }
    return p;
  }
  function archivedMotion(m) {
    const o={id:m.id,startTick:m.startTick,durationTicks:m.durationTicks,fragmentCount:m.fragmentCount};
    if (m.kind) o.shot=m.kind;
    if (m.spin) o.spin=scoreSpin[m.spin];
    for (const k of ['speed','smoothness','effect']) if (m[k]!==undefined) o[k]=m[k];
    return o;
  }
  function movementScore(m) {
    if (!(['forehand','backhand','serve'].includes(m.kind) && Number.isFinite(m.speed) && m.speed>=0 && Number.isFinite(m.effect) && Number.isFinite(m.smoothness) && m.smoothness>=0)) return null;
    return Math.round(100*(Math.min(1,m.speed/40)+Math.min(1,Math.abs(m.effect)/10)+Math.min(1,m.smoothness/10))/3);
  }
  function framesData(frames) {
    const long=frames.some(f=>f.bytes.length>255), prefix=long?[84,84,80,2]:[];
    const n=frames.reduce((len,f)=>len+(long?3:2)+f.bytes.length,prefix.length);
    const result=new Uint8Array(n); result.set(prefix); let p=prefix.length;
    for (const f of frames) {
      if (f.bytes.length>65535) throw problem('protocol');
      result[p++]=f.code; result[p++]=f.bytes.length&255;
      if (long) result[p++]=f.bytes.length>>>8;
      result.set(f.bytes,p); p+=f.bytes.length;
    }
    return {bytes:result,format:long?'trace-pop-frames-16':'pop-tlv8'};
  }

  class Archive {
    constructor(info,progress) {
      this.info=info; this.frames=[]; this.size=0; this.issues=new Set(); this.ended=false;
      this.progress=progress; this.lastPercent=0;
      this.header=null; this.expected=null; this.nfc=0; this.buttons=0; this.sectors=new Set();
      this.samples=[new Set(),new Set()]; this.movements=[]; this.measureFrames=[];
      this.motion=new Motions(k=>this.warn(k),(m,parts)=>{this.movements.push(m); for (const b of parts) this.measureFrames.push({code:0x52,bytes:b});});
      this.frame(5,info.raw);
    }
    frame(code,data) {
      this.size+=data.length+3;
      if (this.size>6*1024*1024 || this.frames.length>=120000) throw problem('protocol');
      this.frames.push({code,bytes:data.slice()});
    }
    warn(key) { this.issues.add(key); }
    unmatched(r) { this.warn('unmatched-reply'); this.frame(0xfe,byte([r.seq,r.op,...r.value])); }
    start(value) {
      this.frame(0x24,value); this.header=value;
      if (value.length<10 || (value[0]&127)!==this.info.marker || utc(value,1,true)!==this.info.start ||
          (this.info.start===null && !equal(value.subarray(1,10),this.info.raw.subarray(7,16)))) this.warn('metadata-disagreement');
      if (value.length>=17) {
        const motions=value[10]|value[11]<<8|value[12]<<16;
        if (motions!==0xffffff) this.expected={motions,nfc:u16(value,13),buttons:u16(value,15)};
        if (value.length!==17) this.warn('extended-header');
      }
      if (!this.expected) this.warn('unknown-counts');
    }
    data(lane,value) {
      this.frame(lane,value);
      if (value.length<4) { this.warn('short-sample'); return; }
      const id=u32(value,0), set=this.samples[lane-2];
      if (set.has(id)) this.warn('duplicate-sample');
      set.add(id);
    }
    notice(op,value) {
      this.frame(op,value);
      if (op===0x52) this.motion.fragment(value);
      else if (op===0x53 || op===0x72) this.nfc++;
      else if (op===0x4f) this.buttons++;
      else if (op===0x60) this.sector(value);
      else if (op===0x5b) { if (value.length) this.warn('unclassified-end'); this.ended=true; }
      else if (op!==0x51 && op!==0x5f) this.warn('unknown-event');
    }
    sector(b) {
      const a=this.samples[0], c=this.samples[1];
      if (b.length<10) this.warn('short-sector');
      else {
        const index=u16(b,6);
        if (u32(b,0)!==this.info.id || u16(b,4)!==this.info.sectors || index>=this.info.sectors || this.sectors.has(index)) this.warn('sector-identity');
        this.sectors.add(index);
        if (u16(b,8)!==a.size+c.size || a.size!==c.size || [...a].some(id=>!c.has(id))) this.warn('sample-coverage');
        if (this.progress && !this.issues.size && this.sectors.size<this.info.sectors) {
          const percent=Math.floor(100*this.sectors.size/this.info.sectors);
          if (percent>this.lastPercent) { this.lastPercent=percent; this.progress(percent); }
        }
      }
      this.samples=[new Set(),new Set()];
    }
    checkCoverage() {
      if (!this.ended || !this.header) this.warn('unfinished-transfer');
      if (this.sectors.size!==this.info.sectors || this.samples.some(s=>s.size)) this.warn('sector-coverage');
      if (this.motion.open || (this.expected && (this.expected.motions!==this.motion.total || this.expected.nfc!==this.nfc || this.expected.buttons!==this.buttons))) this.warn('event-coverage');
      return this.issues.size===0;
    }
    async session(sensorKey) {
      this.checkCoverage();
      const raw=framesData(this.frames), evidence=await digest(framesData(this.measureFrames).bytes);
      const start=this.info.start, unit=sensorKey||null;
      const identity=async stamp=> 'pop-'+await digest(new TextEncoder().encode(JSON.stringify(['pop-wire-v1',unit,this.info.id,stamp])));
      const undatedId=await identity('undated/'+evidence), id=start===null?undatedId:await identity(start);
      const pop={local_id:this.info.id,start_time:start,motions:this.movements.map(archivedMotion)};
      const recognized=this.movements.filter(m=>m.kind);
      const wire={recordId:this.info.id,motionEvidence:evidence,undatedId,sectors:this.info.sectors,rawFormat:raw.format,
        complete:this.issues.size===0,issues:[...this.issues],expected:this.expected,receivedMotions:this.motion.total};
      if (wire.complete) pop.total_shot_count=recognized.length;
      const row={id,device:'POP',started:start===null?null:new Date(start).toISOString(),seconds:null,
        shots:wire.complete?recognized.length:null,strokes:recognized.map(stroke),pop,popWire:wire,raw:encoded(raw.bytes)};
      if (unit) row.sensorKey=unit;
      return row;
    }
  }

  // Older exports may keep the finished transfer without its independent shot count.
  // Recheck the saved frames through the same decoder that received them from the band.
  function verifiedPopMotionCount(row,strokes) {
    const w=row.popWire;
    if (!w || !w.complete || typeof row.raw!=='string' || !row.raw || row.raw.length>8*1024*1024+4) return null;
    try {
      const binary=atob(row.raw),bytes=new Uint8Array(binary.length);
      for (let i=0;i<binary.length;i++) bytes[i]=binary.charCodeAt(i);
      const long=w.rawFormat==='trace-pop-frames-16';
      if (long ? !equal(bytes.subarray(0,4),[84,84,80,2]) : w.rawFormat!=='pop-tlv8') return null;
      let pos=long?4:0,archive;
      while (pos<bytes.length) {
        const header=long?3:2;
        if (pos+header>bytes.length) return null;
        const code=bytes[pos],size=long?u16(bytes,pos+1):bytes[pos+1];pos+=header;
        if (pos+size>bytes.length) return null;
        const data=bytes.subarray(pos,pos+size);pos+=size;
        if (!archive) {
          if (code!==5) return null;
          const info=metadata(data);
          if (!info.tennis || info.id!==w.recordId || info.sectors!==w.sectors) return null;
          archive=new Archive(info);
        } else if (archive.ended) return null;
        else if (code===0x24 && !archive.header) archive.start(data);
        else if (code===2 || code===3) archive.data(code,data);
        else archive.notice(code,data);
      }
      if (!archive || !archive.checkCoverage() || archive.motion.total!==w.receivedMotions || !w.expected ||
          archive.expected.motions!==w.expected.motions) return null;
      const decoded=new Map(archive.movements.map(m=>[m.id,m]));
      for (const stroke of strokes) {
        const motion=decoded.get(stroke.motionId);
        if (!motion || motion.kind!==stroke.kind ||
            Number.isFinite(stroke.racketSpeedKmh) && (!Number.isFinite(motion.speed) ||
              Math.abs(stroke.racketSpeedKmh-motion.speed*3.6)>1e-8*Math.max(1,stroke.racketSpeedKmh))) return null;
      }
      return archive.motion.total;
    } catch (_) { return null; }
  }
  global.verifiedPopMotionCount=verifiedPopMotionCount;

  function aborted(ctx) {
    if (ctx.signal && ctx.signal.aborted) throw ctx.signal.reason || new DOMException('Aborted','AbortError');
  }
  function loggable(state) { return !state.busy && (state.idle || (state.autonomous && state.running)); }
  const pendingLiveSensors=new Set();
  function liveSession(sensor) {
    const key=/^sensor-[a-f0-9]{64}$/.test(sensor || '') ? 'tennis-trace.pop.pending.'+sensor : null;
    let active=false;
    if (key) {
      active=pendingLiveSensors.has(key);
      try { active=active || global.localStorage.getItem(key)==='1'; } catch (_) {}
    }
    return {
      get active() { return active; },
      set(value) {
        active=value;
        if (!key) return;
        if (value) pendingLiveSensors.add(key); else pendingLiveSensors.delete(key);
        try {
          if (value) global.localStorage.setItem(key,'1'); else global.localStorage.removeItem(key);
        } catch (_) {}
      }
    };
  }
  function checkMode(state,session) {
    if (state.busy) throw problem('busy');
    if (state.live && (!state.running || !session.active)) throw problem('liveRecording');
    if (!state.live && !loggable(state)) throw problem('unavailable');
  }
  function translated(reason) { return global.TennisTraceRadio.translatedError(reason); }
  function linkLost(reason) {
    const code=translated(reason).code;
    return code==='disconnected' || code==='overflow';
  }
  function sensorDetails(state) {
    const details={};
    if (state && Number.isFinite(state.battery)) details.batteryPercent=state.battery;
    if (state && Number.isFinite(state.freeKiB)) details.freeKiB=state.freeKiB;
    return details;
  }
  async function readClock(wire,state) {
    const before=Date.now(), value=await wire.command(0x3c,[],0x13), after=Date.now();
    if (value.length<9) throw problem('protocol');
    const stamp=utc(value);
    if (stamp===null) return {...sensorDetails(state),adjusted:false,clockWarning:'clockUnknown'};
    return {...sensorDetails(state),deviceTime:new Date(stamp).toISOString(),offsetSeconds:(stamp-(before+after)/2)/1000,adjusted:false};
  }
  async function prepareClock(wire,adjust,state) {
    const reading=await readClock(wire,state);
    if (!adjust || Math.abs(reading.offsetSeconds)<=5) return reading;
    if (!loggable(state || await wire.status())) throw problem('unavailable');
    const args=clockArgs(Date.now());
    await wire.command(0x47,args,0x7b);
    return null; // Only a subsequent UTC measurement can confirm the accepted write.
  }
  async function verifyClock(wire,state) {
    let checked=sensorDetails(state);
    try {
      checked=await readClock(wire,state);
      if (!Number.isFinite(checked.offsetSeconds) || Math.abs(checked.offsetSeconds)>5) throw problem('clockUnverified');
      return {...checked,adjusted:true};
    } catch (reason) {
      aborted(wire.ctx);
      if (translated(reason).code==='cancelled') throw reason;
      const failure=problem('clockUnverified');
      failure.cause=translated(reason);
      failure.clockReading={...checked,adjusted:false,clockWarning:'clockUnverified'};
      throw failure;
    }
  }
  async function clock(wire,adjust,state) {
    const reading=await prepareClock(wire,adjust,state);
    return reading || verifyClock(wire,state);
  }
  async function directory(wire,counts,readingEntry) {
    const n=await wire.command(0x0b,directoryArgs,6);
    if (n.length!==1) throw problem('protocol');
    if (counts) { counts.directoryChecked=true; counts.emptyDirectory=n[0]===0; }
    const entries=[], ids=new Set();
    for (let i=1;i<=n[0];i++) {
      if (readingEntry) readingEntry(i,n[0]);
      const item=metadata(await wire.command(0x10,[...directoryArgs,i],5));
      if (ids.has(item.id)) throw problem('directoryChanged');
      ids.add(item.id); entries.push(item);
    }
    return entries;
  }
  // On some units idle mode retains the previous active-mode running bit after STOP.
  function stopped(state) { return state.idle && !state.busy; }
  function sameDirectory(first,current) {
    if (first.length!==current.length) return false;
    const byId=new Map(current.map(entry=>[entry.id,entry]));
    return first.every(entry=>{
      const now=byId.get(entry.id);
      return now && equal(entry.raw,now.raw);
    });
  }
  async function transition(wire,op,args,expect,check) {
    try { await wire.command(op,args,expect); }
    catch (error) {
      aborted(wire.ctx);
      if (linkLost(error)) throw error;
      // A late response cannot justify repeating a mode-changing write. Read the actual mode first.
      let state;
      try { state=await wire.status(); } catch (_) { throw error; }
      if (!check(state)) throw error;
    }
  }
  function restoration(wire,ctx,session) {
    const restore=async (fresh,known) => {
      wire.ctx=fresh; wire.sink=null;
      try {
        let state=known || await wire.status();
        if (state.busy) throw problem('recovery');
        if (state.autonomous && state.running) { session.set(false); return state; }
        if (!state.idle && !(session.active && state.live && state.running)) throw problem('recovery');
        if (state.live) {
          await transition(wire,7,[0],0x23,s=>s.idle && !s.busy);
          state=await wire.status();
          if (state.busy || !state.idle) throw problem('recovery');
        }
        await transition(wire,0x1d,starts.autonomous,0x21,s=>s.autonomous && s.running);
        state=await wire.status();
        if (state.busy || !state.autonomous || !state.running) throw problem('recovery');
        session.set(false);
        return state;
      } catch (reason) {
        const failure=problem('recovery'); failure.cause=translated(reason); throw failure;
      }
    };
    ctx.onFinish(restore);
    return {finish:async known=>{ const state=await restore(ctx,known); ctx.onFinish(null); return state; }};
  }
  async function pause(wire,state) {
    if (state.idle) return state;
    await transition(wire,7,[0],0x23,stopped);
    let next=await wire.status();
    if ((next.autonomous || next.live) && !next.busy) next=await wire.status();
    if (!stopped(next)) throw problem('verification');
    return next;
  }
  async function save(ctx,row) {
    const receipt=await ctx.save([row]);
    if (!receipt || !Array.isArray(receipt.savedIds) || !Array.isArray(receipt.deletedIds)
        || (!receipt.savedIds.includes(row.id) && !receipt.deletedIds.includes(row.id))) throw problem('storage');
    return receipt;
  }
  async function transfer(wire,info,progress) {
    const archive=new Archive(info,progress); wire.sink=archive;
    let failure=null;
    try {
      const header=await wire.command(9,[...info.key,255,255,15],0x24);
      if (archive.frames.length>1) archive.warn('data-before-header');
      archive.start(header);
      // The request/reply marks a new archive. A band can restart its notification sequence here.
      wire.recent.clear();
      const end=Date.now()+5*60000;
      let grace=false;
      while (!archive.ended) {
        aborted(wire.ctx);
        if (Date.now()>=end) throw problem('verification');
        try {
          const extra=await wire.consume(Math.min(grace?1500:18000,end-Date.now()));
          if (extra) archive.unmatched(extra);
        } catch (reason) {
          if (grace || translated(reason).code!=='timeout') throw reason;
          // Keep the same request open briefly for a delayed end. New requests require a known boundary.
          grace=true;
        }
      }
    } catch (reason) {
      archive.warn('interrupted'); failure=translated(reason);
      failure.unfinishedStream=!archive.ended && !(failure.replyReceived && archive.frames.length===1);
    } finally { wire.sink=null; }
    archive.checkCoverage();
    return {archive,failure};
  }
  const retryableIssues=new Set(['sector-coverage','sample-coverage','event-coverage','duplicate-sample','fragment','fragment-count','motion-start','orphan-fragment','unfinished-motion','short-sample']);
  const retainedIssues=new Set(['unknown-counts','extended-header','unknown-event','unclassified-fragment','unclassified-motion','unclassified-end']);
  async function recording(wire,info,retry,progress) {
    const first=await transfer(wire,info,progress);
    let chosen=first, other=null, failure=first.failure;
    const issues=first.archive.issues;
    if (retry && !failure && first.archive.ended && issues.size && !wire.ambiguities && [...issues].every(issue=>retryableIssues.has(issue))) {
      try {
        if (progress) progress(0);
        const second=await transfer(wire,info,progress);
        failure=second.failure;
        if (!second.archive.issues.size || second.archive.frames.length>first.archive.frames.length) {
          chosen=second; other=first;
        } else other=second;
      } catch (reason) { failure=translated(reason); }
    }
    if (chosen.archive.frames.length===1 && failure) throw failure;
    const row=await chosen.archive.session(wire.ctx.sensorKey);
    if (!row.popWire.complete && other && other.archive.frames.length>1) {
      const alt=await other.archive.session(wire.ctx.sensorKey);
      if (row.raw!==alt.raw) row.popOtherArchives=[{raw:alt.raw,pop:alt.pop,popWire:alt.popWire,sensorKey:alt.sensorKey}];
    }
    return {row,failure};
  }
  async function sync(wire,ctx) {
    const manage=ctx.native && ctx.removeConfirmed;
    const counts={count:0,received:0,saved:0,newEntries:0,alreadyStored:0,previouslyDeleted:0,removed:0,released:0,
      retained:0,partialRecordings:0,unknownRemovals:0,skipped:0,classificationKnown:true};
    let state, recovery, failure=null, failedStage=null, failedDetail=null, usable=true, workStarted=false;
    function stage(name,detail={}) {
      counts.stage=name;
      if (detail.detail) counts.detail=detail.detail; else delete counts.detail;
      if (typeof ctx.stage==='function') ctx.stage(name,detail);
    }
    function failed(reason) {
      if (!failure) { failure=translated(reason); failedStage=counts.stage; failedDetail=counts.detail; }
      if (reason.unfinishedStream || linkLost(reason.cause||reason)) usable=false;
    }

    try {
      if (manage) {
        stage('pause');
        state=await wire.status();
        Object.assign(counts,sensorDetails(state));
        const session=liveSession(ctx.sensorKey);
        checkMode(state,session);
        if (!state.live) session.set(false);
        recovery=restoration(wire,ctx,session);
        state=await pause(wire,state);
      }
      workStarted=true;
      stage('directory',{detail:'directoryCount'});
      const initial=await directory(wire,counts,(index,total)=>stage('directory',{index,total,detail:'directoryEntry'}));
      const entries=initial.filter(info=>info.tennis), release=[];
      let missingProof=false;
      counts.skipped=initial.length-entries.length;
      if (typeof ctx.progress==='function') ctx.progress(0,entries.length);
      for (let i=0;i<entries.length;i++) {
        const info=entries[i], detail={index:i+1,total:entries.length};
        aborted(ctx);
        stage('transfer',{...detail,detail:'fileData'});
        counts.retained++;
        const progress=typeof ctx.progress==='function' ? percent=>ctx.progress(i,entries.length,percent) : null;
        const captured=await recording(wire,info,manage,progress);
        const row=captured.row;
        counts.received++;
        if (row.popWire.complete && progress) progress(100);
        stage('save',{...detail,detail:'saveReceipt'});
        let receipt;
        try { receipt=await save(ctx,row); }
        catch (storageError) {
          if (!captured.failure) throw storageError;
          stage('transfer',{...detail,detail:'fileData'}); counts.storageUnconfirmed=true; throw captured.failure;
        }
        const present=receipt.savedIds.includes(row.id);
        if (present) {
          counts.count++; counts.saved++;
          if (!row.popWire.complete) counts.partialRecordings++;
          if ((receipt.newIds||[]).includes(row.id)) counts.newEntries++;
          if ((receipt.existingIds||[]).includes(row.id)) counts.alreadyStored++;
        } else { counts.skipped++; counts.previouslyDeleted++; }
        if (manage) {
          if (!info.owned || info.start===null) counts.protectedRecordings=(counts.protectedRecordings||0)+1;
          else if (!present) counts.unverifiedDeleted=(counts.unverifiedDeleted||0)+1;
        }
        if (receipt.classificationKnown!==true) counts.classificationKnown=false;
        if (captured.failure) { stage('transfer',{...detail,detail:'fileData'}); throw captured.failure; }
        if (!row.popWire.complete && !row.popWire.issues.every(issue=>retainedIssues.has(issue))) {
          stage('transfer',{...detail,detail:'fileData'}); throw problem('verification');
        }
        if (manage && present && info.owned && info.start!==null && row.popWire.complete) {
          if (ctx.sensorKey && !wire.ambiguities && receipt.durable===true && (receipt.verifiedRawIds||[]).includes(row.id)) release.push(info);
          else { counts.unverifiedCopies=(counts.unverifiedCopies||0)+1; missingProof=true; }
        }
        if (typeof ctx.progress==='function') ctx.progress(i+1,entries.length);
      }

      if (missingProof) { stage('save',{detail:'saveReceipt'}); throw problem('verification'); }
      if (release.length) {
        stage('cleanup',{total:release.length,detail:'verifyDirectory'});
        // Only confirmed copies from this completed pass can be released. Check the entire
        // directory first so a changed later entry cannot cause a partially deleted batch.
        const current=await directory(wire);
        if (wire.ambiguities || !sameDirectory(initial,current)) throw problem('directoryChanged');
        state=await wire.status();
        if (wire.ambiguities || !stopped(state)) throw problem('verification');
        for (let i=0;i<release.length;i++) {
          stage('cleanup',{index:i+1,total:release.length,detail:'deleteFile'});
          aborted(ctx);
          if (wire.ambiguities) throw problem('directoryChanged');
          try { await wire.command(0x2e,[...release[i].key],1); }
          catch (reason) {
            counts.retained--; counts.unknownRemovals++;
            const uncertain=problem('removalUnconfirmed'); uncertain.cause=translated(reason); throw uncertain;
          }
          counts.retained--; counts.removed++; counts.released++;
        }
      }
      counts.noNew=counts.received===0 || (counts.classificationKnown && counts.newEntries===0);
    } catch (reason) { failed(reason); }

    let timing, refreshed;
    if (workStarted && usable && !ctx.signal.aborted && !wire.pendingCommand) {
      stage('clock',{detail:'clockRead'});
      try { timing=await clock(wire,true,state); }
      catch (reason) {
        const cause=reason.cause||reason;
        if (ctx.signal.aborted || translated(cause).code==='cancelled') failed(reason);
        else timing=reason.clockReading || {...sensorDetails(state),adjusted:false,clockWarning:'clockUnknown'};
        if (linkLost(cause)) usable=false;
      }
      if (usable && !ctx.signal.aborted) {
        try { refreshed=await wire.status(); }
        catch (reason) {
          if (ctx.signal.aborted || translated(reason).code==='cancelled') failed(reason);
          if (linkLost(reason)) usable=false;
        }
      }
      if (timing) {
        Object.assign(timing,refreshed && sensorDetails(refreshed));
        Object.assign(counts,timing,{clockAdjusted:timing.adjusted===true});
        if (typeof ctx.observeClock==='function') ctx.observeClock(timing);
      }
    }
    if (recovery) {
      if (!usable || (ctx.signal.aborted && wire.pendingCommand)) {
        counts.recoveryUnconfirmed=true; ctx.onFinish(null);
      } else if (!ctx.signal.aborted) {
        stage('restore');
        try { await recovery.finish(refreshed); }
        catch (reason) { counts.recoveryUnconfirmed=true; ctx.onFinish(null); failed(reason); }
      }
      // A cancellation at a known frame boundary can still use the transport's
      // fresh, bounded cleanup context to check and restore our recording mode.
    }
    if (ctx.signal.aborted && !failure) failed(problem('cancelled'));
    if (failure) {
      counts.stage=failure.stage=failedStage;
      if (failedDetail) counts.detail=failure.detail=failedDetail; else delete counts.detail;
      failure.counts=counts; throw failure;
    }
    counts.stage='done'; delete counts.detail; return counts;
  }
  async function challenge(wire,ctx,state) {
    const goal=ctx.challenge || {}, kind=goal.kind, target=goal.target;
    if (!['forehand','backhand','serve'].includes(kind) || ![5,10,20,50].includes(target)) throw problem('protocol');
    const session=liveSession(ctx.sensorKey);
    checkMode(state,session);
    const recovery=restoration(wire,ctx,session);
    session.set(true);
    await pause(wire,state);
    const start=Date.now(), moves=[], chosen=[], scores=[], frames=[], issues=new Set();
    let rawBytes=0;
    const record=(code,data)=>{
      rawBytes+=3+data.length;
      if (rawBytes>6*1024*1024 || frames.length>=120000) throw problem('protocol');
      frames.push({code,bytes:data.slice()});
    };
    const motion=new Motions(k=>issues.add(k),m=>{
      moves.push(m);
      if (m.kind!==kind || chosen.length>=target) return;
      const score=movementScore(m);
      if (score!==null) scores.push(score);
      chosen.push({id:m.id,score});
      if (typeof ctx.progress==='function') ctx.progress(chosen.length,target);
      if (typeof global.dispatchEvent==='function' && typeof global.CustomEvent==='function') {
        global.dispatchEvent(new CustomEvent('tennis-trace-motion',{detail:{kind,hits:chosen.length,target,score,motion:archivedMotion(m)}}));
      }
    });
    wire.sink={warn:k=>issues.add(k),data:record,notice:(op,value)=>{record(op,value); if (op===0x52) motion.fragment(value);},
      unmatched:r=>{issues.add('unmatched-reply');record(0xfe,byte([r.seq,r.op,...r.value]));}};
    try {
      if (typeof ctx.progress==='function') ctx.progress(0,target);
      await transition(wire,0x1d,starts.live,0x21,s=>s.live && s.running);
      const limit=start+90*60000;
      while (chosen.length<target) {
        aborted(ctx);
        if (Date.now()>=limit) throw problem('unavailable');
        const extra=await wire.consume(Math.min(90000,limit-Date.now()));
        if (extra) wire.sink.unmatched(extra);
      }
    } finally { wire.sink=null; }
    const end=Date.now(), raw=framesData(frames), sum=scores.reduce((a,b)=>a+b,0);
    const result={kind,target,hits:chosen.length,measured:scores.length,sum,scores,code:`TT1.${kind}.${target}.${scores.length}.${sum}`};
    if (scores.length) result.sessionScore=Math.round(sum/scores.length);
    const id='pop-challenge-'+await digest(new TextEncoder().encode(JSON.stringify([ctx.sensorKey||null,start,await digest(raw.bytes)])));
    const row={id,device:'POP',started:new Date(start).toISOString(),seconds:Math.max(0,(end-start)/1000),shots:moves.filter(m=>m.kind).length,
      strokes:moves.filter(m=>m.kind).map(stroke),pop:{motions:moves.map(archivedMotion)},raw:encoded(raw.bytes),
      challenge:Object.assign({selected:chosen,rawFormat:raw.format,issues:[...issues]},result)};
    if (ctx.sensorKey) row.sensorKey=ctx.sensorKey;
    let storageFailure=null;
    try {
      const saved=await save(ctx,row);
      if (!saved.savedIds.includes(id)) throw problem('storage');
    } catch (error) { storageFailure=error; }
    await recovery.finish();
    if (storageFailure) throw storageFailure;
    return {challengeResult:Object.assign({sessionId:id},result)};
  }

  async function run(action,ctx) {
    if (!['sync','clock','adjustClock','challenge'].includes(action)) throw problem('unavailable');
    if (Array.isArray(ctx.services) && ctx.services.length) {
      const tennis=ctx.services.find(s=>String(s.uuid).toLowerCase()===service);
      if (!tennis || !Array.isArray(tennis.characteristics) || channels.some(id=>!tennis.characteristics.some(c=>String(c.uuid).toLowerCase()===id))) throw problem('unavailable');
    }
    for (const id of channels) { aborted(ctx); await ctx.subscribe(id); }
    const wire=new Wire(ctx);
    if (action==='challenge') return challenge(wire,ctx,await wire.status());
    if (action==='sync') return sync(wire,ctx);
    if (typeof ctx.stage==='function') ctx.stage('clock');
    const reading=await clock(wire,action==='adjustClock');
    try { Object.assign(reading,sensorDetails(await wire.status())); }
    catch (reason) { aborted(ctx); if (translated(reason).code==='cancelled') throw reason; }
    return reading;
  }
  global.TennisTraceTransport.register('POP',{services:[service],actions:['sync','clock','adjustClock','challenge'],canDelete:true,run});
})(globalThis);
