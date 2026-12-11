/* Read-only importer for user-selected SQLite 3 tables. No SQL statements are executed. */
(function(){
  'use strict';
  async function scanSQLite(buffer,kind,cooperate) {
    var bytes=new Uint8Array(buffer),size=bytes.length,view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
    function bad(){throw new Error('invalid-sqlite');}
    function unsupported(){throw new Error('unsupported-sqlite');}
    function u16(i){return view.getUint16(i,false);}
    function u32(i){return view.getUint32(i,false);}
    if(size<512||String.fromCharCode.apply(null,bytes.subarray(0,16))!=='SQLite format 3\u0000')bad();
    var pageSize=u16(16);if(pageSize===1)pageSize=65536;
    if(pageSize<512||pageSize>65536||(pageSize&(pageSize-1))!==0||size%pageSize!==0)bad();
    if(![1,2].includes(bytes[18])||![1,2].includes(bytes[19])||bytes[21]!==64||bytes[22]!==32||bytes[23]!==32)bad();
    var U=pageSize-bytes[20],pages=size/pageSize;
    if(U<480 || (u32(24)===u32(92)&&u32(28)>pages))bad();
    if(u32(24)===u32(92)&&u32(28)>0)pages=u32(28);
    var encoding=u32(56);if(encoding<1||encoding>3)unsupported();
    var decoder=new TextDecoder(['','utf-8','utf-16le','utf-16be'][encoding],{fatal:true}),seenPages=new Set(),budget=0;
    function page(pageNumber){
      if(!Number.isInteger(pageNumber)||pageNumber<1||pageNumber>pages||seenPages.has(pageNumber))bad();
      seenPages.add(pageNumber);return (pageNumber-1)*pageSize;
    }
    function vi(data,position,limit){
      var v=0n;
      for(var i=0;i<9;i++){
        if(position>=limit)bad();var b=data[position++];
        if(i===8)return {n:(v<<8n)+BigInt(b),at:position};
        v=(v<<7n)+BigInt(b&127);if(!(b&128))return {n:v,at:position};
      }
      bad();
    }
    function bounded(x,max){if(x<0n||x>BigInt(max))bad();return Number(x);}
    function safeInteger(x){return x>=-9007199254740991n&&x<=9007199254740991n?Number(x):x.toString();}
    function record(data,keep){
      var length=data.length,pos=vi(data,0,length),header=bounded(pos.n,length),types=[];
      if(header<pos.at)bad();
      while(pos.at<header){pos=vi(data,pos.at,header);types.push(bounded(pos.n,Math.max(13,2*length+13)));if(types.length>32767)bad();}
      if(pos.at!==header)bad();
      var at=header,values=[],dv=new DataView(data.buffer,data.byteOffset,data.byteLength);
      types.forEach(function(type,index){
        var widths=[0,1,2,3,4,6,8,8,0,0],n=type<10?widths[type]:Math.floor((type-12)/2);
        if(type===10||type===11||n<0||at+n>length)bad();var value;
        if(keep&&!keep[index]){values.push(null);at+=n;return;}if(type===0)value=null;
        else if(type===8||type===9)value=type-8;
        else if(type===7){value=dv.getFloat64(at,false);if(!Number.isFinite(value))value=null;}
        else if(type<=6){var x=0n;for(var j=0;j<n;j++)x=(x<<8n)+BigInt(data[at+j]);value=safeInteger(BigInt.asIntN(n*8,x));}
        else if(type%2)value=decoder.decode(data.subarray(at,at+n));
        else value=data.slice(at,at+n);
        values.push(value);at+=n;
      });
      if(at!==length)bad();return values;
    }
    function content(base,at,P,end,indexPage){
      budget+=P;if(budget>size)bad();
      var low=Math.floor((U-12)*32/255)-23,high=indexPage?Math.floor((U-12)*64/255)-23:U-35,local=P;
      if(P>high){var candidate=low+(P-low)%(U-4);local=candidate<=high?candidate:low;}
      if(at+local+(P>local?4:0)>end)bad();
      if(P===local)return {bytes:bytes.subarray(at,at+local),end:at+local};
      var result=new Uint8Array(P),next=u32(at+local),filled=local;result.set(bytes.subarray(at,at+local));
      while(filled<P){
        var overflow=page(next);next=u32(overflow);var take=Math.min(U-4,P-filled);
        result.set(bytes.subarray(overflow+4,overflow+4+take),filled);filled+=take;
      }
      if(next!==0)bad();return {bytes:result,end:at+local+4};
    }
    async function walk(root,indices,keep){
      var stack=[{id:root,depth:0}],rows=[],previous=null;
      var steps=0;while(stack.length){
        if(cooperate && ++steps%32===0)await cooperate();
        var frame=stack.pop();if(frame.record){rows.push(frame.record);continue;}if(frame.depth>64)bad();
        var base=page(frame.id),start=base+(frame.id===1?100:0),end=base+U,type=bytes[start];
        var interior=type===5||type===2,indexPage=type===10||type===2;
        if((![2,5,10,13].includes(type))||indexPage!==!!indices)bad();
        var count=u16(start+3),head=interior?12:8,endPointers=start+head+2*count,cellStart=u16(start+5)||65536;
        if(endPointers>base+cellStart||base+cellStart>end||endPointers>end)bad();
        var nextFrames=[],spans=[];
        for(var i=0;i<count;i++){
          var at=base+u16(start+head+i*2),origin=at;
          if(at<base+cellStart||at>=end)bad();
          if(interior){if(at+4>end)bad();nextFrames.push({id:u32(at),depth:frame.depth+1});at+=4;}
          if(type===5){var separator=vi(bytes,at,end);spans.push([origin,separator.at]);continue;}
          var payload=vi(bytes,at,end),P=bounded(payload.n,size);at=payload.at;
          var rowid=null;if(!indexPage){var id=vi(bytes,at,end);rowid=BigInt.asIntN(64,id.n);at=id.at;}
          var got=content(base,at,P,end,indexPage);spans.push([origin,got.end]);
          var entry={id:rowid===null?null:safeInteger(rowid),values:record(got.bytes,keep)};
          if(interior)nextFrames.push({record:entry});else{
            if(rowid!==null && previous!==null&&rowid<=previous)bad();if(rowid!==null)previous=rowid;rows.push(entry);
          }
        }
        spans.sort(function(a,b){return a[0]-b[0];});for(var j=1;j<spans.length;j++)if(spans[j-1][1]>spans[j][0])bad();
        if(interior){nextFrames.push({id:u32(start+8),depth:frame.depth+1});for(var k=nextFrames.length-1;k>=0;k--)stack.push(nextFrames[k]);}
      }return rows;
    }
    function splitSql(body){
      var top=[],segment='',depth=0,quote='';
      for(var i=0;i<body.length;i++){
        var c=body[i];if(quote){
          segment+=c;if(c===quote){if(quote!==']'&&body[i+1]===quote){segment+=body[++i];}else quote='';}
          continue;
        }
        if(c==='"'||c==="'"||c==='['){quote=c==='['?']':c;segment+=c;continue;}
        if(c.charCodeAt(0)===96){quote=c;segment+=c;continue;}
        if(c==='(')depth++;else if(c===')'){if(depth===0)bad();depth--;}
        if(c===','&&!depth){top.push(segment.trim());segment='';}else segment+=c;
      }
      if(quote||depth)bad();if(segment.trim())top.push(segment.trim());return top;
    }
    function token(str){
      var text=str.trim(),c=text[0];if(!c)bad();
      if(c==='"'||c==="'"||c==='['||c.charCodeAt(0)===96){var end=c==='['?']':c,name='';
        for(var i=1;i<text.length;i++){if(text[i]===end){if(end!==']'&&text[i+1]===end){name+=end;i++;continue;}return {name:name,rest:text.slice(i+1).trim(),quoted:true};}name+=text[i];}bad();}
      var m=/^[^\s,(]+/.exec(text);if(!m)bad();return {name:m[0],rest:text.slice(m[0].length).trim(),quoted:false};
    }
    function schema(sql){
      if(typeof sql!=='string')unsupported();
      var a=sql.indexOf('('),b=sql.lastIndexOf(')');if(a<0||b<=a)unsupported();
      var terms=splitSql(sql.slice(a+1,b)),columns=[],defaults=Object.create(null),pk=[],inline=null,alias=null;var noRow=/\bWITHOUT\s+ROWID\b/i.test(sql.slice(b+1));
      terms.forEach(function(term){
        var first=token(term),part=term;if(!first.quoted&&/^CONSTRAINT$/i.test(first.name)){var named=token(first.rest);part=named.rest;first=token(part);}
        if(!first.quoted&&/^(PRIMARY|CHECK|UNIQUE|FOREIGN)$/i.test(first.name)){
          if(/^PRIMARY\s+KEY\s*\(/i.test(part)){var l=part.indexOf('('),r=part.lastIndexOf(')');pk=splitSql(part.slice(l+1,r)).map(function(x){return token(x).name;});}
          return;
        }
        var rest=first.rest,declared=rest?token(rest):{name:'',rest:''};var integer=/^INTEGER$/i.test(declared.name)&&(!declared.rest||/^(CONSTRAINT|PRIMARY|NOT|NULL|UNIQUE|CHECK|DEFAULT|COLLATE|REFERENCES|GENERATED)\b/i.test(declared.rest));columns.push({name:first.name,integer:integer});
        var defaultMatch=/\bDEFAULT\s+\(?\s*(NULL|TRUE|FALSE|[-+]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][-+]?\d+)?|'(?:[^']|'')*')/i.exec(rest);
        if(defaultMatch){var d=defaultMatch[1];defaults[first.name]=d[0]==="'"?d.slice(1,-1).replace(/''/g,"'"):/^null$/i.test(d)?null:/^true$/i.test(d)?1:/^false$/i.test(d)?0:Number(d);}
        if(/\bPRIMARY\s+KEY\b/i.test(rest)){inline=first.name;pk=[first.name];if(integer&&!/\bPRIMARY\s+KEY\s+DESC\b/i.test(rest))alias=first.name;}
      });
      if(!columns.length)unsupported();
      if(!noRow && !inline && pk.length===1){var match=columns.find(function(c){return c.name.toLowerCase()===pk[0].toLowerCase();});if(match&&match.integer)alias=match.name;}
      var names=columns.map(function(c){return c.name;});
      if(noRow){pk=pk.map(function(key){var n=names.find(function(v){return v.toLowerCase()===key.toLowerCase();});if(!n)bad();return n;});names=pk.concat(names.filter(function(v){return !pk.includes(v);}));}
      return {names:names,defaults:defaults,alias:noRow?null:alias,indices:noRow};
    }
    var catalog=await walk(1,false),tables=Object.create(null),found=Object.create(null);
    catalog.forEach(function(row){var a=row.values;if(a.length===5&&a[0]==='table'&&typeof a[1]==='string'&&Number.isInteger(a[3])&&a[3]>0)found[a[1].toLowerCase()]={root:a[3],sql:a[4]};});
    var actual=found.saved_sessions?(found.sessions?'hybrid':'current'):found.sessions?'legacy':found.tb_activities?'pop':null;
    if(!actual||(kind==='pop'&&actual!=='pop')||(kind==='journal'&&actual==='pop'))unsupported();
    var core=['sessions','play_strokes'],extension=['saved_sessions','deleted_sessions','transfer_info','play_exclusion_proofs'],allowed;
    if(actual==='pop')allowed=['tb_activities'];
    else if(actual==='hybrid')allowed=extension.concat(core,['trace_session_links','sync_exclusions']);
    else allowed=(actual==='current'?extension:core).concat(['sync_exclusions']);
    for(var ti=0;ti<allowed.length;ti++){
      var name=allowed[ti];if(!found[name])continue;
      var cols=schema(found[name].sql),normalized=cols.names.map(function(c){return c.toLowerCase();}),keep=null;
      if(name==='tb_activities'){
        var metrics=new Set(['local_id','start_time','duration_time','total_shot_count','forehand_count','backhand_count','serves_count','volley_count','smash_count','drop_count','best_rally','piq_score','max_piq_score','forehand_avg_score','backhand_avg_score','serve_avg_score','effective_playing_time','rate','activity_level','avg_racket_speed','max_racket_speed','avg_power','max_power','swing_entity_avg_json','swing_entity_max_json','rally_distribution_json','activity_statistics_spin_json','motions','remove_state']);
        ['forehand','backhand','serve','volley','smash','dropShot'].forEach(function(k){['avg','max'].forEach(function(m){metrics.add(k+'_'+m+'_speed');metrics.add(m+'_'+k+'_speed');});});
        keep=normalized.map(function(k){return metrics.has(k);});
      }
      var rows=await walk(found[name].root,cols.indices,keep);
      if(new Set(normalized).size!==normalized.length)bad();
      var required={saved_sessions:['id','body'],transfer_info:['id','body'],trace_session_links:['session_id','journal_id','origin_key'],sync_exclusions:['identity'],play_exclusion_proofs:['marker','play_id','ambiguous'],deleted_sessions:['id'],sessions:['id','source'],play_strokes:['session_id','ordinal'],tb_activities:['local_id','start_time']}[name];
      if(required.some(function(k){return !normalized.includes(k);}))unsupported();
      tables[name]=rows.map(function(rec){
        if(rec.values.length>cols.names.length)bad();
        var out=Object.create(null);cols.names.forEach(function(key,i){
          if(keep&&!keep[i])return;var val=i<rec.values.length?rec.values[i]:Object.prototype.hasOwnProperty.call(cols.defaults,key)?cols.defaults[key]:null;if(key===cols.alias&&val===null)val=rec.id;
          out[normalized[i]]=val;
        });return out;
      });
    }return {kind:actual,tables:tables};
  }
  function abortProblem(){var e=new Error('cancelled');e.name='AbortError';return e;}
  function read(bytes,options) {
    options=options||{};var signal=options.signal;if(signal&&signal.aborted)return Promise.reject(abortProblem());
    var data=bytes.byteOffset===0&&bytes.byteLength===bytes.buffer.byteLength?bytes.buffer:bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),kind=options.kind||'any';
    function cooperatively(){if(signal&&signal.aborted)throw abortProblem();
      return scanSQLite(data,kind,function(){return new Promise(function(resolve,reject){setTimeout(function(){if(signal&&signal.aborted)reject(abortProblem());else resolve();},0);});});}
    if(typeof Worker!=='function'||typeof URL.createObjectURL!=='function')return Promise.resolve().then(cooperatively);
    return new Promise(function(resolve,reject){
      var script='self.onmessage=async function(e){try{postMessage({ok:true,result:await ('+scanSQLite.toString()+')(e.data.buffer,e.data.kind)});}catch(ex){postMessage({ok:false,error:ex.message});}};';
      var url=URL.createObjectURL(new Blob([script],{type:'text/javascript'})),w;
      try{w=new Worker(url);}catch(e){URL.revokeObjectURL(url);Promise.resolve().then(cooperatively).then(resolve,reject);return;}
      function clean(){w.terminate();URL.revokeObjectURL(url);if(signal)signal.removeEventListener('abort',cancel);}
      function cancel(){clean();reject(abortProblem());}
      if(signal)signal.addEventListener('abort',cancel,{once:true});
      w.onmessage=function(e){clean();if(e.data.ok)resolve(e.data.result);else reject(new Error(e.data.error||'invalid-sqlite'));};
      w.onerror=function(){clean();reject(new Error('invalid-sqlite'));};
      w.postMessage({buffer:data,kind:kind},[data]);
    });
  }
  window.TennisTraceSqlite={read:read};
})();
