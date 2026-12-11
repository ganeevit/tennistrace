package app.racketjournal.local;

import android.database.Cursor;
import android.database.sqlite.SQLiteDatabase;
import android.util.Base64;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.Iterator;
import java.util.Locale;
import java.util.Map;

/** Rebuilds derived measurements from journal evidence. Identity, annotations and archive rows stay intact. */
final class PlayJournalEvents {
    private static final String[] KINDS={null,null,"serve","forehand","backhand","smash","dropShot","dropShot","volley","volley"};
    private static final String[] ZONES={null,null,"right",null,"handle",null,"center","left",null,"head"};
    private static final String[] SPIN_STYLES={"flat","topspin","slice"};
    private static final String[] DERIVED={"at","kind","kindCode","kindEstimated","side","timeTrusted","zone","impactCode","spin","spinCode","spinPct","powerPct","speedKmh","sourceSpeedKmh","spinRpm","rowIndex","session_id","ordinal","elapsed_s","stroke_code","strokeCode","impact_zone","spin_type","spin_percent","speed_percent","speed_kmh","pitch_raw","roll_raw","spin_rpm"};
    private PlayJournalEvents() {}

    private static int u16(byte[] b,int at) { return (b[at]&255) | ((b[at+1]&255)<<8); }
    private static int number(JSONObject o,int max,String... names) {
        if (o!=null) for (String name:names) {
            Object v=o.opt(name);
            if (!(v instanceof Number)) continue;
            double n=((Number)v).doubleValue();
            if (n>=0 && n<=max && n==Math.rint(n)) return (int)n;
        }
        return -1;
    }
    private static String label(String[] labels,int index) { return index>=0 && index<labels.length ? labels[index] : null; }
    private static JSONArray list(JSONObject o,String name) {
        JSONArray a=o==null?null:o.optJSONArray(name);
        return a==null?new JSONArray():a;
    }
    private static boolean named(JSONArray a,String key) {
        for (int i=0;i<a.length();i++) if(key.equals(a.opt(i)))return true;
        return false;
    }
    private static boolean hasDate(JSONObject row,String container) {
        JSONObject annotation=row.optJSONObject(container);
        return annotation!=null && annotation.has("started");
    }

    private static final class Event {
        int ordinal, at, code, zone, spin, intensity, power, rpm;
        double speed;
        Event(byte[] bytes,int index) {
            int p=61+13*index;
            ordinal=index+1; at=u16(bytes,p); code=bytes[p+2]&255; zone=bytes[p+3]&255; spin=bytes[p+4]&255;
            intensity=bytes[p+5]&255; power=bytes[p+6]&255; speed=u16(bytes,p+7); rpm=u16(bytes,p+11);
        }
        Event(JSONObject r,int index) {
            int rowIndex=number(r,Integer.MAX_VALUE-1,"rowIndex");
            ordinal=rowIndex>=0?rowIndex+1:number(r,Integer.MAX_VALUE,"ordinal");
            if(ordinal<=0)ordinal=index+1;
            at=number(r,65535,"elapsed_s","at"); code=number(r,255,"stroke_code","kindCode","strokeCode","kind");
            zone=number(r,255,"impact_zone","impactCode","zone"); spin=number(r,255,"spin_type","spinCode","spin");
            intensity=number(r,100,"spin_percent","spinPct"); power=number(r,100,"speed_percent","powerPct");
            for(String key:new String[]{"speed_kmh","sourceSpeedKmh","speedKmh"}) {
                Object value=r==null?null:r.opt(key);
                if(JournalData.number(value,65535)){speed=((Number)value).doubleValue();break;}
            }
            rpm=number(r,65535,"spin_rpm","spinRpm","rpm");
        }
    }
    private static final class Events {
        final JSONArray strokes=new JSONArray(),markers=new JSONArray(),unknown=new JSONArray();
        final double seconds;
        int previousAt=-1,previousOrdinal=-1,latest=-1;
        Events(double seconds) { this.seconds=seconds; }
        void add(Event e) throws JSONException {
            JSONObject v=new JSONObject().put("rowIndex",e.ordinal-1);
            if(e.at>=0)v.put("at",e.at);
            if(e.code>=0)v.put("kindCode",e.code);
            boolean timed=e.at>=0 && (seconds<0||e.at<=seconds) && e.at>=latest;
            if(timed)latest=e.at;else if(e.at>=0)v.put("timeTrusted",false);
            String kind=label(KINDS,e.code);
            if(kind==null) {
                (e.code==10?markers:unknown).put(v); previousAt=-1;
            } else {
                if(e.code==2 && timed && e.ordinal==previousOrdinal+1 && previousAt>=0 && e.at>=previousAt && e.at-previousAt<=3) {
                    kind="smash";v.put("kindEstimated",true);
                }
                v.put("kind",kind);
                if(e.code==6||e.code==8)v.put("side","forehand");
                if(e.code==7||e.code==9)v.put("side","backhand");
                if(e.zone>=0) {v.put("impactCode",e.zone);v.put("zone",label(ZONES,e.zone));}
                if(e.spin>=0) {
                    v.put("spinCode",e.spin);
                    v.put("spin",label(SPIN_STYLES,e.spin));
                }
                if(e.intensity>=0 && e.intensity<=100)v.put("spinPct",e.intensity);
                if(e.power>=0 && e.power<=100)v.put("powerPct",e.power);
                if(e.speed>0) {v.put("sourceSpeedKmh",e.speed);if(kind.equals("serve"))v.put("speedKmh",e.speed);}
                if(e.rpm>0)v.put("spinRpm",e.rpm);
                strokes.put(v);previousAt=timed?e.at:-1;
            }
            previousOrdinal=e.ordinal;
        }
        JSONObject fields() throws JSONException {
            return new JSONObject().put("strokes",strokes).put("shots",strokes.length()).put("markers",markers).put("markerCount",markers.length())
                .put("unknownEvents",unknown).put("unknownCount",unknown.length()).put("rowCount",strokes.length()+markers.length()+unknown.length());
        }
    }
    private static JSONObject fromRaw(JSONObject row,String encoded,String expectedTag) throws Exception {
        if(encoded==null || encoded.length()>2*JournalData.MIB)return null;
        byte[] raw;
        try {raw=Base64.decode(encoded,Base64.DEFAULT);} catch(IllegalArgumentException e){return null;}
        int count=NormalizedJournal.rows(raw);
        if(count<0)return null;
        String digest=LegacyJournal.hash(raw),id=row.optString("id",""),sourceId="play-"+digest;
        boolean strongId=id.matches("play-[0-9a-f]{64}"),checked=raw.length==63+13*count;
        if((strongId&&!sourceId.equals(id))||(expectedTag!=null&&!expectedTag.equals(digest)))return null;
        if(!checked&&!strongId&&!digest.equals(expectedTag)&&!sourceId.equals(row.opt("playSourceId")))return null;
        int seconds=u16(raw,57);
        Events events=new Events(seconds);
        for(int i=0;i<count;i++)events.add(new Event(raw,i));
        JSONObject out=events.fields().put("seconds",seconds).put("checksumVerified",checked);
        JSONObject stamp=new JSONObject().put("hour",raw[51]&255).put("minute",raw[52]&255).put("second",raw[53]&255)
            .put("day",raw[54]&255).put("month",raw[55]&255).put("year",2000+(raw[56]&255));
        out.put("localStamp",stamp);
        String local=NormalizedJournal.rawStart(raw);
        boolean edited=named(list(row,"journalEditedFields"),"started") || hasDate(row,"annotation") || hasDate(row,"legacyAnnotation");
        if(!edited && (row.isNull("started")||local.equals(row.opt("started"))))out.put("started",local.isEmpty()||local.startsWith("2012-09-01T")?JSONObject.NULL:local);
        String identity=checked?LegacyMarks.play(raw):null;
        if(identity!=null)out.put("legacyIdentity",identity);
        if(row.isNull("raw"))out.put("raw",encoded);
        if(!strongId&&(row.isNull("raw")||encoded.equals(row.opt("raw"))))out.put("playSourceId",sourceId);
        return out;
    }
    private static JSONObject fromRows(JSONObject row,JSONArray source,double duration,boolean standalone) throws Exception {
        if(source.length()>JournalData.MAX_STROKES)throw JournalData.limit();
        ArrayList<Event> events=new ArrayList<>(source.length());
        boolean ordered=true;
        for(int i=0;i<source.length();i++) {
            JSONObject item=source.optJSONObject(i);
            events.add(new Event(item,i));
            if(number(item,Integer.MAX_VALUE,"ordinal")<=0&&number(item,Integer.MAX_VALUE-1,"rowIndex")<0)ordered=false;
        }
        if(ordered)events.sort(Comparator.comparingInt(e->e.ordinal));
        Events projected=new Events(duration);
        int previous=-1;
        for(Event e:events){if(ordered&&e.ordinal==previous)return null;projected.add(e);previous=e.ordinal;}
        JSONObject out=projected.fields();
        JSONArray saved=list(row,"strokes");
        int priorShots=0;
        for(int i=0;i<saved.length();i++) {
            JSONObject shot=saved.optJSONObject(i);
            if(shot!=null && JournalData.choice(shot.opt("kind"),"forehand","backhand","serve","smash","volley","dropShot"))priorShots++;
        }
        if(source.length()<number(row,Integer.MAX_VALUE,"rowCount") || source.length()<number(row,Integer.MAX_VALUE,"shots") || projected.strokes.length()<priorShots) {
            if(priorShots>0)return repairPartialSpin(row,source);
            JSONObject partial=new JSONObject().put("strokes",projected.strokes);
            if(projected.markers.length()>0 && !row.has("markers"))partial.put("markers",projected.markers);
            if(projected.unknown.length()>0 && !row.has("unknownEvents"))partial.put("unknownEvents",projected.unknown);
            if(standalone && !row.has("legacyPlayEvents"))partial.put("legacyPlayEvents",source);
            return partial;
        }
        if(row.isNull("seconds")&&duration>=0)out.put("seconds",duration);
        if(standalone && !row.has("legacyPlayEvents"))out.put("legacyPlayEvents",source);
        return out;
    }
    private static void keepExtras(JSONObject row,JSONObject projected) throws Exception {
        JSONArray old=list(row,"strokes"),strokes=projected.getJSONArray("strokes");
        Map<Integer,JSONObject> byIndex=new HashMap<>();
        for(int i=0;i<old.length();i++) {
            JSONObject item=old.optJSONObject(i);if(item==null)continue;
            int index=number(item,Integer.MAX_VALUE,"rowIndex");
            if(index<0 && old.length()==projected.optInt("rowCount"))index=i;
            if(index>=0)byIndex.put(index,item);
        }
        for(int i=0;i<strokes.length();i++) {
            JSONObject fresh=strokes.getJSONObject(i),prior=byIndex.get(fresh.getInt("rowIndex"));
            if(prior==null || prior.has("at")&&!NormalizedJournal.same(prior.opt("at"),fresh.opt("at")))continue;
            if(fresh.isNull("spinCode") && fresh.optString("kind").equals(prior.opt("kind"))) {
                int code=number(prior,255,"spinCode","spin_type","spin");
                if(code>=0)fresh.put("spinCode",code).put("spin",label(SPIN_STYLES,code));
                else if(JournalData.choice(prior.opt("spin"),"flat","topspin","slice","withSpin"))fresh.put("spin",prior.get("spin"));
            }
            for(Iterator<String> it=prior.keys();it.hasNext();) {
                String key=it.next();if(!JournalData.choice(key,DERIVED))fresh.put(key,prior.get(key));
            }
        }
    }
    private static JSONObject play(JSONObject row,SQLiteDatabase db) throws Exception {
        JSONObject result=fromRaw(row,row.opt("raw") instanceof String?row.getString("raw"):null,null),prior=null;
        if(result!=null)return result;
        JSONArray archives=list(row,"legacyRecords");
        String id=row.optString("id","");
        for(int i=0;i<archives.length();i++) {
            JSONObject entry=archives.optJSONObject(i),session=entry==null?null:entry.optJSONObject("session");
            if(session==null||!"play".equalsIgnoreCase(session.optString("source","")))continue;
            JSONObject tag=session.optJSONObject("play_log");
            String digest=tag!=null&&tag.opt("sha256") instanceof String?tag.getString("sha256"):null;
            if(tag!=null && "base64".equals(tag.opt("encoding")) && tag.opt("data") instanceof String) {
                result=fromRaw(row,tag.getString("data"),digest);if(result!=null)return result;
            }
            if(prior==null && !entry.optBoolean("ambiguousStrokeOwner") && entry.optJSONArray("play_strokes")!=null &&
                    (!id.matches("play-[0-9a-f]{64}")||digest==null||id.equals("play-"+digest)))prior=entry;
        }
        double seconds=row.optDouble("seconds",-1);
        if(db!=null && !id.isEmpty()) {
            try(Cursor c=db.rawQuery("SELECT s.id,s.duration_s FROM sessions s JOIN trace_session_links l ON l.session_id=s.id WHERE l.journal_id=? AND s.source='play' ORDER BY l.origin_key!='main',s.id",new String[]{id})) {
                while(c.moveToNext()) {
                    long coreId=c.getLong(0);
                    Object bytes=NormalizedJournal.readCell(db,coreId,"play_log",StandardCharsets.UTF_8);
                    if(bytes instanceof byte[]) {
                        result=fromRaw(row,Base64.encodeToString((byte[])bytes,Base64.NO_WRAP),null);if(result!=null)return result;
                    }
                    if(prior==null) {
                        JSONArray records=new JSONArray();
                        try(Cursor events=db.query("play_strokes",NormalizedJournal.STROKE,"session_id=?",new String[]{Long.toString(coreId)},null,null,"ordinal")) {
                            while(events.moveToNext()) {
                                if(records.length()>=JournalData.MAX_STROKES)throw JournalData.limit();
                                JSONObject item=new JSONObject();
                                for(int j=0;j<events.getColumnCount();j++)item.put(events.getColumnName(j),LegacyJournal.cell(events,j));
                                records.put(item);
                            }
                        }
                        if(records.length()>0)prior=new JSONObject().put("session",new JSONObject().put("duration_s",c.isNull(1)?JSONObject.NULL:c.getLong(1))).put("play_strokes",records);
                    }
                }
            }
        }
        JSONArray rows=prior==null?null:prior.optJSONArray("play_strokes");
        if(prior!=null) {
            JSONObject session=prior.getJSONObject("session");
            if(seconds<0)seconds=session.optDouble("duration_s",-1);
            if(rows.length()==0 && number(session,Integer.MAX_VALUE,"stroke_count")!=0)rows=null;
        }
        if(rows==null)rows=row.optJSONArray("legacyPlayEvents");
        if(rows==null && row.optJSONObject("legacyBrowser")!=null)rows=row.getJSONObject("legacyBrowser").optJSONArray("play_strokes");
        boolean standalone=false;
        if(rows==null) {
            JSONArray body=list(row,"strokes");
            boolean rawRows=false,partialKind=false;
            for(int i=0;i<body.length();i++) {
                JSONObject s=body.optJSONObject(i);
                if(s==null)continue;
                if(number(s,255,"stroke_code","strokeCode","kind")>=0 || s.isNull("kind")&&number(s,255,"kindCode")>=0)rawRows=true;
                if(s.opt("kind") instanceof String && number(s,255,"kindCode","stroke_code","strokeCode")<0)partialKind=true;
            }
            if(rawRows&&!partialKind){rows=body;standalone=true;}
        }
        if(rows==null && list(row,"strokes").length()>0) {
            JSONArray events=new JSONArray();java.util.HashSet<Integer> indices=new java.util.HashSet<>();boolean complete=true;
            for(String key:new String[]{"strokes","markers","unknownEvents"}) {
                JSONArray group=list(row,key);
                for(int i=0;i<group.length();i++) {
                    JSONObject event=group.optJSONObject(i);
                    int index=number(event,Integer.MAX_VALUE-1,"rowIndex");
                    if(index<0||!indices.add(index)||number(event,255,"kindCode")<0||(!event.isNull("zone")&&number(event,255,"impactCode")<0)||(!event.isNull("spin")&&number(event,255,"spinCode")<0)){complete=false;break;}
                    events.put(event);
                }
                if(!complete)break;
            }
            int recorded=number(row,Integer.MAX_VALUE,"rowCount"),shots=number(row,Integer.MAX_VALUE,"shots");
            if(complete && (recorded<0||recorded==events.length()) && (shots<0||shots==list(row,"strokes").length()))rows=events;
        }
        return rows==null?null:fromRows(row,rows,seconds,standalone);
    }
    private static int originalOrdinal(JSONObject row) {
        int index=number(row,Integer.MAX_VALUE-1,"rowIndex");
        return index>=0?index+1:number(row,Integer.MAX_VALUE,"ordinal");
    }
    private static Map<Integer,Event> indexedEvents(JSONArray records) {
        Map<Integer,Event> indexed=new HashMap<>();
        for(int i=0;i<records.length();i++) {
            JSONObject record=records.optJSONObject(i);
            int ordinal=originalOrdinal(record);
            if(ordinal>0)indexed.put(ordinal,indexed.containsKey(ordinal)?null:new Event(record,i));
        }
        return indexed;
    }
    private static JSONObject repairPartialSpin(JSONObject row,JSONArray records) throws JSONException {
        JSONArray before=row.optJSONArray("strokes"),after=new JSONArray();
        if(before==null)return null;
        Map<Integer,Event> archived=records==null?null:indexedEvents(records);
        Map<Integer,Event> prior=archived==null?null:indexedEvents(before);
        boolean changed=false;
        for(int i=0;i<before.length();i++) {
            JSONObject stroke=before.optJSONObject(i);
            Object repaired=before.get(i);
            if(stroke!=null) {
                int kind=number(stroke,255,"kindCode","stroke_code","strokeCode","kind");
                boolean recognized=kind>=0 ? label(KINDS,kind)!=null :
                    JournalData.choice(stroke.opt("kind"),"forehand","backhand","serve","smash","volley","dropShot");
                int code=number(stroke,255,"spin_type","spinCode","spin");
                int ordinal=originalOrdinal(stroke),at=number(stroke,65535,"elapsed_s","at");
                Event source=prior!=null && prior.get(ordinal)!=null ? archived.get(ordinal) : null;
                if(source!=null && source.spin>=0 && (kind>=0 ? kind==source.code : stroke.optString("kind").equals(label(KINDS,source.code))) &&
                        (at<0 || source.at<0 || at==source.at))code=source.spin;
                String style=label(SPIN_STYLES,code);
                if(recognized && code>=0 && (number(stroke,255,"spinCode")!=code ||
                        (style==null ? !stroke.isNull("spin") : !style.equals(stroke.opt("spin"))))) {
                    repaired=new JSONObject(stroke.toString()).put("spinCode",code).put("spin",style);
                    changed=true;
                }
            }
            after.put(repaired);
        }
        return changed ? new JSONObject().put("strokes",after) : null;
    }
    static boolean repair(JSONObject row,SQLiteDatabase db) throws Exception {
        JSONObject projected;
        if("PLAY".equals(row.opt("device"))) {
            projected=play(row,db);
            if(projected==null)projected=repairPartialSpin(row,null);
            else if(projected.has("rowCount"))keepExtras(row,projected);
        } else if("POP".equals(row.opt("device"))) projected=pop(row,db);
        else return false;
        if(projected==null)return false;
        boolean changed=false;
        for(Iterator<String> it=projected.keys();it.hasNext();) {
            String key=it.next();Object value=projected.get(key);
            if(!row.has(key)||!NormalizedJournal.same(row.opt(key),value)){row.put(key,value);changed=true;}
        }
        return changed;
    }
    private static Object json(Object value) {
        if(!(value instanceof String))return value;
        try{return JournalData.parse((String)value,JournalData.ROW_BYTES);}catch(Exception unavailable){return null;}
    }
    private static JSONObject pop(JSONObject row,SQLiteDatabase db) throws Exception {
        if("challenge".equals(row.opt("journalEntryType")))return null;
        Object source=json(row.opt("pop"));
        if(source==null || source==JSONObject.NULL) {
            JSONArray records=list(row,"legacyRecords");
            for(int i=0;i<records.length();i++) {
                JSONObject entry=records.optJSONObject(i);if(entry==null)continue;
                if(entry.optJSONObject("activity")!=null){source=entry.getJSONObject("activity");break;}
                JSONObject session=entry.optJSONObject("session");
                if(session!=null && "pop".equalsIgnoreCase(session.optString("source",""))){source=json(session.opt("pop_json"));if(source!=null && source!=JSONObject.NULL)break;}
            }
        }
        if((source==null || source==JSONObject.NULL) && db!=null) {
            try(Cursor c=db.rawQuery("SELECT s.id FROM sessions s JOIN trace_session_links l ON l.session_id=s.id WHERE l.journal_id=? AND s.source='pop' ORDER BY l.origin_key!='main',s.id LIMIT 1",new String[]{row.optString("id","")})) {
                if(c.moveToFirst())source=json(NormalizedJournal.readCell(db,c.getLong(0),"pop_json",StandardCharsets.UTF_8));
            }
        }
        JSONObject pop=source instanceof JSONObject?(JSONObject)source:null;
        Object motionValue=pop==null?source:json(pop.isNull("motions")?pop.opt("strokes"):pop.opt("motions"));
        if(!(motionValue instanceof JSONArray))return null;
        JSONArray motions=(JSONArray)motionValue,prior=list(row,"strokes"),strokes=new JSONArray();
        if(motions.length()==0)return null;
        if(motions.length()>JournalData.MAX_STROKES)throw JournalData.limit();
        boolean live=row.optJSONObject("popWire")!=null;
        Map<String,Integer> positions=new HashMap<>();
        if(live)for(int i=0;i<prior.length();i++){
            JSONObject p=prior.optJSONObject(i);strokes.put(prior.get(i));
            if(p!=null&&p.opt("motionId") instanceof String){String k=p.getString("motionId");positions.put(k,positions.containsKey(k)?-1:i);}
        }
        for(int i=0;i<motions.length();i++) {
            JSONObject m=motions.optJSONObject(i);if(m==null)continue;
            int position=i;
            if(live){
                String id=m.optString("id","");
                if(positions.containsKey(id))position=positions.get(id);
                else if(prior.length()!=motions.length() || prior.optJSONObject(i)==null || !prior.getJSONObject(i).optString("kind","").equals(m.optString("shot",m.optString("kind",""))))continue;
                if(position<0)continue;
            }
            JSONObject old=live||prior.length()==motions.length()?prior.optJSONObject(position):null;
            JSONObject s=old==null?new JSONObject():new JSONObject(old.toString());
            String originalKind=null;
            for(String key:new String[]{"shot","kind","stroke_type","stroke"}) {
                String kind=m.optString(key,"").toLowerCase(Locale.ROOT);
                if("dropshot".equals(kind))kind="dropShot";
                if(JournalData.choice(kind,"forehand","backhand","serve","volley","smash","dropShot")){originalKind=kind;s.put("kind",kind);break;}
            }
            String spin=m.optString("spin",m.optString("spin_type","")).toUpperCase(Locale.ROOT);
            if("FLAT".equals(spin))s.put("spin","flat");
            if("LIFTED".equals(spin)||"TOPSPIN".equals(spin))s.put("spin","topspin");
            if("SLICED".equals(spin)||"SLICE".equals(spin))s.put("spin","slice");
            if("WITHSPIN".equals(spin))s.put("spin","withSpin");
            Object mps=m.opt("racketSpeedMps") instanceof Number?m.opt("racketSpeedMps"):m.opt("speed");
            Object kmh=m.opt("racketSpeedKmh") instanceof Number?m.opt("racketSpeedKmh"):m.opt("racket_speed_kmh");
            if(JournalData.number(mps,Double.MAX_VALUE/3.6))s.put("racketSpeedMps",mps);
            if(JournalData.number(kmh,Double.MAX_VALUE))s.put("racketSpeedKmh",kmh);
            else if(JournalData.number(mps,Double.MAX_VALUE/3.6))s.put("racketSpeedKmh",((Number)mps).doubleValue()*3.6);
            for(String key:new String[]{"at","powerPct","spinPct","spinRpm","smoothness","intensity","movementScore","effect"}) {
                Object value=m.opt(key);
                if("at".equals(key)&&!(value instanceof Number))value=m.opt("elapsed_s");
                if("effect".equals(key)&&m.opt("effectSpeed") instanceof Number)value=m.opt("effectSpeed");
                if(!(value instanceof Number))continue;
                double n=((Number)value).doubleValue();
                if(Double.isFinite(n) && (key.equals("effect")||n>=0) && (!JournalData.choice(key,"powerPct","spinPct")||n<=100))s.put(key,value);
            }
            double speed=JournalData.number(mps,Double.MAX_VALUE)?((Number)mps).doubleValue():JournalData.number(kmh,Double.MAX_VALUE)?((Number)kmh).doubleValue()/3.6:-1;
            Object effect=m.opt("effectSpeed") instanceof Number?m.opt("effectSpeed"):m.opt("effect");
            if(JournalData.choice(originalKind,"forehand","backhand","serve")&&speed>=0&&effect instanceof Number&&Double.isFinite(((Number)effect).doubleValue())&&JournalData.number(m.opt("smoothness"),Double.MAX_VALUE)){
                double sum=Math.min(1,speed/40)+Math.min(1,Math.abs(((Number)effect).doubleValue())/10)+Math.min(1,m.getDouble("smoothness")/10);
                s.put("movementScore",Math.round(100*sum/3));
            } else s.remove("movementScore");
            if(live)strokes.put(position,s);else strokes.put(s);
        }
        JSONObject fields=new JSONObject().put("strokes",strokes);
        if(row.isNull("pop")&&pop!=null)fields.put("pop",pop);
        if(row.isNull("shots")&&number(pop,Integer.MAX_VALUE,"total_shot_count")>=0)fields.put("shots",pop.get("total_shot_count"));
        return fields;
    }
}
