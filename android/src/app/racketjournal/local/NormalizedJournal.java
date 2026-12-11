package app.racketjournal.local;

import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.database.sqlite.SQLiteDatabase;
import android.database.sqlite.SQLiteStatement;
import android.util.Base64;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;
import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.nio.charset.Charset;
import java.nio.charset.StandardCharsets;
import java.time.DateTimeException;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Iterator;
import java.util.Locale;
import java.util.Objects;

/** Relational v4 projection. All writes participate in the calling journal transaction. */
final class NormalizedJournal {
    static final String[] STROKE = {"ordinal", "elapsed_s", "stroke_code", "impact_zone", "spin_type", "spin_percent", "speed_percent", "speed_kmh", "pitch_raw", "roll_raw", "spin_rpm"};
    private static final String STROKE_INSERT = "INSERT INTO play_strokes(session_id," + String.join(",", STROKE) + ") VALUES(?,?,?,?,?,?,?,?,?,?,?,?)";
    private static final DateTimeFormatter WALL = DateTimeFormatter.ofPattern("uuuu-MM-dd'T'HH:mm:ss", Locale.ROOT);
    private static final int CHUNK = 64 * 1024;
    private NormalizedJournal() {}

    static void create(SQLiteDatabase db, Context context) {
        try (BufferedReader in = new BufferedReader(new InputStreamReader(context.getAssets().open("schema.sql"), StandardCharsets.UTF_8))) {
            StringBuilder statement = new StringBuilder();
            String line;
            while ((line = in.readLine()) != null) {
                if (line.equals("-- next statement")) runSchemaStatement(db, statement);
                else statement.append(line).append('\n');
            }
            runSchemaStatement(db, statement);
        } catch (IOException e) { throw new IllegalStateException("Cannot read assets/schema.sql", e); }
    }

    private static void runSchemaStatement(SQLiteDatabase db, StringBuilder text) {
        String sql = text.toString().trim();
        text.setLength(0);
        // The helper enables foreign keys in onConfigure, before its creation transaction.
        if (!sql.isEmpty() && !(db.inTransaction() && sql.startsWith("PRAGMA foreign_keys"))) db.execSQL(sql);
    }

    static void originalExclusion(SQLiteDatabase db, String identity) {
        db.execSQL("INSERT OR IGNORE INTO sync_exclusions(identity) VALUES(?)", new Object[]{identity});
    }

    private static Object scalar(Cursor c, int i) {
        switch (c.getType(i)) {
            case Cursor.FIELD_TYPE_NULL: return null;
            case Cursor.FIELD_TYPE_INTEGER: return c.getLong(i);
            case Cursor.FIELD_TYPE_FLOAT: return c.getDouble(i);
            case Cursor.FIELD_TYPE_BLOB: return c.getBlob(i);
            default: return c.getString(i);
        }
    }

    private static Object archiveCell(Object value) {
        if (value == null || value == JSONObject.NULL) return null;
        if (value instanceof JSONObject) {
            JSONObject tagged = (JSONObject)value;
            if ("base64".equals(tagged.opt("encoding")) && tagged.opt("data") instanceof String) {
                return Base64.decode(tagged.optString("data"), Base64.DEFAULT);
            }
        }
        return value;
    }

    private static void cell(ContentValues values, String name, Object value) {
        if (value == null || value == JSONObject.NULL) values.putNull(name);
        else if (value instanceof byte[]) values.put(name, (byte[])value);
        else if (value instanceof Float || value instanceof Double) values.put(name, ((Number)value).doubleValue());
        else if (value instanceof Number) values.put(name, ((Number)value).longValue());
        else if (value instanceof Boolean) values.put(name, (Boolean)value);
        else values.put(name, value.toString());
    }

    private static Long numberId(Object value) {
        if (value instanceof Long || value instanceof Integer || value instanceof Short || value instanceof Byte) return ((Number)value).longValue();
        if (value instanceof String) {
            try { return Long.valueOf((String)value); } catch (NumberFormatException ignored) { return null; }
        }
        return null;
    }

    private static Long mapped(SQLiteDatabase db, String journal, String origin) {
        try (Cursor c = db.rawQuery("SELECT session_id FROM trace_session_links WHERE journal_id=? AND origin_key=?", new String[]{journal, origin})) {
            return c.moveToFirst() ? c.getLong(0) : null;
        }
    }

    private static boolean occupied(SQLiteDatabase db, long id) {
        try (Cursor c = db.rawQuery("SELECT 1 FROM sessions WHERE id=?", new String[]{String.valueOf(id)})) { return c.moveToFirst(); }
    }

    private static long insertCore(SQLiteDatabase db, ContentValues values, Long preferred) {
        boolean usePreferred = preferred != null && !occupied(db, preferred);
        if (usePreferred) values.put("id", preferred);
        long inserted = db.insertOrThrow("sessions", null, values);
        return usePreferred ? preferred : inserted;
    }

    private static void link(SQLiteDatabase db, long session, String journal, String origin) {
        db.execSQL("INSERT INTO trace_session_links(session_id,journal_id,origin_key) VALUES(?,?,?)", new Object[]{session,journal,origin});
    }

    private static byte[] playBytes(JSONObject row, JSONObject archive) throws Exception {
        Object value = row.opt("raw");
        String digest = null;
        if (archive != null) {
            Object stored = archive.opt("play_log");
            if (!(stored instanceof JSONObject)) return null;
            JSONObject tag = (JSONObject)stored;
            if (!"base64".equals(tag.opt("encoding"))) return null;
            if (tag.opt("data") instanceof String) value = tag.opt("data");
            else if (!"raw".equals(tag.opt("sessionField"))) return null;
            if (tag.opt("sha256") instanceof String) digest = tag.optString("sha256");
        }
        if (!(value instanceof String)) return null;
        byte[] raw = Base64.decode((String)value,Base64.DEFAULT);
        if (digest != null && !digest.equals(LegacyJournal.hash(raw))) throw JournalData.invalid();
        return raw;
    }

    private static int u16(byte[] data,int pos) { return (data[pos]&255) | ((data[pos+1]&255)<<8); }
    static int rows(byte[] data) {
        if (data == null || data.length<61 || (data[0]&255)!=0x55 || data[1]!=2 || data[2]!=0) return -1;
        int count=u16(data,59), end=61+13*count;
        if (data.length==end) return count;
        if (data.length!=end+2) return -1;
        int crc=0x1d0f;
        for (int i=0;i<end;i++) {
            crc ^= (data[i]&255)<<8;
            for (int bit=0;bit<8;bit++) crc=((crc<<1)^((crc&0x8000)!=0?0x1021:0))&65535;
        }
        return crc==u16(data,end) ? count : -1;
    }

    static String rawStart(byte[] raw) {
        if (raw == null || raw.length < 57 || (raw[0]&255)!=0x55 || raw[1]!=2 || raw[2]!=0) return "";
        try {
            return LocalDateTime.of(2000+(raw[56]&255),raw[55]&255,raw[54]&255,raw[51]&255,raw[52]&255,raw[53]&255).format(WALL);
        } catch (DateTimeException ignored) { return ""; }
    }

    private static String popStart(JSONObject row) {
        JSONObject pop = row.optJSONObject("pop");
        Object source = pop == null ? null : pop.opt("start_time");
        if (source instanceof Number || source instanceof String) {
            String date=LegacyJournal.popDate(source);
            if(date!=null)return date;
            if(source instanceof String && ((String)source).contains("T")) {
                try { Instant.parse((String)source); return (String)source; } catch(DateTimeException ignored){}
                try { LocalDateTime.parse((String)source); return (String)source; } catch(DateTimeException ignored){}
            }
            if(source instanceof String)try{java.time.LocalDate.parse((String)source);return (String)source;}catch(DateTimeException ignored){}
            return "";
        }
        return row.opt("started") instanceof String ? row.optString("started") : "";
    }

    static void repairPopProjection(SQLiteDatabase db,JSONObject row) throws JSONException {
        JSONObject pop=row.optJSONObject("pop");
        if(pop==null||!row.isNull("popWire")||!row.isNull("challenge"))return;
        Long id=mapped(db,row.getString("id"),"main");
        if(id==null)return;
        String corrected=popStart(row);
        try(Cursor c=db.rawQuery("SELECT started_at FROM sessions WHERE id=?",new String[]{id.toString()})){
            if(!c.moveToFirst())return;
            String previous=c.getString(0);
            if(previous!=null&&!previous.equals(corrected)&&LegacyJournal.priorPopDate(pop.opt("start_time"),previous)){
                ContentValues values=new ContentValues();values.put("started_at",corrected);
                db.update("sessions",values,"id=?",new String[]{id.toString()});
            }
        }
    }

    private static void bind(SQLiteStatement insert, int position, Object value) {
        if (value instanceof Float || value instanceof Double) insert.bindDouble(position, ((Number)value).doubleValue());
        else if (value instanceof Number) insert.bindLong(position, ((Number)value).longValue());
        else if (value instanceof byte[]) insert.bindBlob(position, (byte[])value);
        else if (value != null && value != JSONObject.NULL) insert.bindString(position,value.toString());
        else insert.bindNull(position);
    }

    private static void storeStrokes(SQLiteDatabase db, long id, JSONArray prior, byte[] raw) throws Exception {
        db.delete("play_strokes", "session_id=?", new String[]{String.valueOf(id)});
        SQLiteStatement insert = db.compileStatement(STROKE_INSERT);
        try {
            insert.bindLong(1,id);
            if (prior != null) {
                for (int i=0;i<prior.length();i++) {
                    JSONObject event = prior.getJSONObject(i);
                    for (int j=0;j<STROKE.length;j++) bind(insert,j+2,archiveCell(event.get(STROKE[j])));
                    insert.executeInsert();
                }
                return;
            }
            int count=rows(raw);
            for (int i=0;i<count;i++) {
                int p=61+13*i;
                insert.bindLong(2,i+1L); insert.bindLong(3,u16(raw,p));
                for (int j=2;j<=6;j++) insert.bindLong(j+2,raw[p+j]&255);
                insert.bindLong(9,u16(raw,p+7)); insert.bindLong(10,raw[p+9]&255);
                insert.bindLong(11,raw[p+10]&255); insert.bindLong(12,u16(raw,p+11));
                insert.executeInsert();
            }
        } finally { insert.close(); }
    }

    /** JSON object member order has no bearing on whether a saved session changed. */
    static boolean same(Object a, Object b) throws JSONException {
        if (a == b) return true;
        if (a instanceof Number && b instanceof Number) {
            if (!(a instanceof Float || a instanceof Double || b instanceof Float || b instanceof Double)) return ((Number)a).longValue()==((Number)b).longValue();
            return Double.compare(((Number)a).doubleValue(),((Number)b).doubleValue())==0;
        }
        if (a instanceof JSONObject && b instanceof JSONObject) {
            JSONObject x=(JSONObject)a,y=(JSONObject)b;
            if (x.length()!=y.length()) return false;
            for (Iterator<String> it=x.keys();it.hasNext();) { String k=it.next(); if(!y.has(k)||!same(x.get(k),y.get(k)))return false; }
            return true;
        }
        if (a instanceof JSONArray && b instanceof JSONArray) {
            JSONArray x=(JSONArray)a,y=(JSONArray)b;
            if (x.length()!=y.length()) return false;
            for(int i=0;i<x.length();i++)if(!same(x.get(i),y.get(i)))return false;
            return true;
        }
        return Objects.equals(a,b);
    }

    private static void aliasField(JSONObject base, JSONObject row, String name, String preferred, String alternate) throws JSONException {
        if (!row.has(name)) return;
        Object incoming=row.opt(name);
        boolean setPreferred=base.has(preferred)||!base.has(alternate);
        for (String key : new String[]{preferred,alternate}) {
            if (!base.has(key) && !(setPreferred && key.equals(preferred))) continue;
            Object old=base.opt(key);
            if (incoming==null || incoming==JSONObject.NULL) { base.remove(key); continue; }
            if (incoming instanceof Boolean && old instanceof Number) {
                double bit=((Number)old).doubleValue();
                if (bit==0 || bit==1) {
                    if (bit!=((Boolean)incoming?1:0))base.put(key,(Boolean)incoming?1:0);
                    continue;
                }
            }
            base.put(key,incoming);
        }
    }

    private static JSONArray mergedSets(JSONArray current, JSONArray old, boolean editing) throws JSONException {
        JSONArray out=new JSONArray();
        for(int i=0;i<current.length();i++) {
            JSONObject update=current.optJSONObject(i), original=old==null?null:old.optJSONObject(i);
            if(update==null) { out.put(current.get(i)); continue; }
            JSONObject result=original==null?new JSONObject():new JSONObject(original.toString());
            if(editing)for(String key:new String[]{"partner","opponent","opponent2"})if(!update.has(key))result.remove(key);
            for(Iterator<String> it=update.keys();it.hasNext();) {
                String key=it.next();
                if(!key.equals("us")&&!key.equals("them")&&!key.equals("score")) result.put(key,update.get(key));
            }
            if(!update.isNull("us")&&!update.isNull("them")) {
                int us=update.getInt("us"), them=update.getInt("them");
                String pattern="\\s*"+us+"\\s*[-:–]\\s*"+them+"(?:\\s*\\(\\d{1,2}\\))?\\s*";
                if(update.optString("score","").matches(pattern))result.put("score",update.getString("score"));
                else if(!result.optString("score","").matches(pattern)) result.put("score",us+":"+them);
                if(original==null||original.has("us"))result.put("us",us);
                if(original==null||original.has("them"))result.put("them",them);
            } else if(update.has("score"))result.put("score",update.get("score"));
            out.put(result);
        }
        return out;
    }

    private static Object annotation(JSONObject row, Object original, String deviceStart, boolean editing) throws JSONException {
        JSONObject base=null;
        if(original instanceof String)try{base=new JSONObject((String)original);}catch(JSONException ignored){}
        if(original!=null && base==null && !editing) return original;
        JSONObject out=base==null?new JSONObject():new JSONObject(base.toString());
        JSONObject extra=row.optJSONObject("annotation");
        if(extra==null)extra=row.optJSONObject("legacyAnnotation");
        if(extra!=null)for(Iterator<String> it=extra.keys();it.hasNext();){String k=it.next();if(!out.has(k))out.put(k,extra.get(k));}
        aliasField(out,row,"favorite","favorite","isFavorite");
        aliasField(out,row,"mode","kind","mode");
        aliasField(out,row,"notes","notes","note");
        for(String key:new String[]{"score","surface","format","doubles","indoors","feeling","editedAt"}) {
            if(row.has(key)) { if(row.isNull(key))out.remove(key);else out.put(key,row.get(key)); }
        }
        if(row.opt("venue") instanceof String)out.put("place",row.getString("venue"));
        if(JournalData.choice(row.opt("matchFormat"),"singles","doubles"))out.put("format",row.getString("matchFormat"));
        if("otherSurface".equals(row.opt("surface")))out.put("surface","other");
        if("difficult".equals(row.opt("feeling")))out.put("feeling","tough");
        if(row.optJSONArray("sets")!=null)out.put("sets",mergedSets(row.getJSONArray("sets"),out.optJSONArray("sets"),editing));
        else if(row.has("sets")&&row.isNull("sets"))out.remove("sets");
        if(row.opt("started") instanceof String && !row.getString("started").equals(deviceStart)) out.put("started",row.getString("started"));
        else if(editing && row.has("started"))out.remove("started");
        if(base!=null&&same(base,out))return original;
        if(out.length()==0 && original==null)return null;
        return out.toString();
    }

    static void put(SQLiteDatabase db, JSONObject row, boolean editing) throws Exception { put(db,row,editing,null); }

    static void put(SQLiteDatabase db, JSONObject row, boolean editing, String verifiedSlot) throws Exception { put(db,row,editing,verifiedSlot,false); }

    static void put(SQLiteDatabase db, JSONObject row, boolean editing, String verifiedSlot, boolean literalArchive) throws Exception {
        String device=row.getString("device").toLowerCase(Locale.ROOT);
        JSONArray old=row.optJSONArray("legacyRecords");
        boolean represented=false;
        if(old!=null)for(int i=0;i<old.length();i++) {
            JSONObject record=old.optJSONObject(i);
            JSONObject source=record==null?null:record.optJSONObject("session");
            if(source==null || !device.equalsIgnoreCase(source.optString("source","")))continue;
            represented=materialize(db,row,device,record,source,editing,verifiedSlot,i,literalArchive) || represented;
        }
        if(!represented)materialize(db,row,device,null,null,editing,verifiedSlot,0,false);
    }

    private static boolean materialize(SQLiteDatabase db, JSONObject row, String device, JSONObject record, JSONObject archived,
                                       boolean editing,String verifiedSlot,int ordinal,boolean literalArchive) throws Exception {
        String journal=row.getString("id");
        boolean play=device.equals("play");
        byte[] raw=play?playBytes(row,archived):null;
        Object pop=play?null:archived!=null?archiveCell(archived.opt("pop_json")):archiveCell(row.opt("pop"));
        if((play&&raw==null)||(!play&&pop==null))return false;
        String slot,started,origin;
        Long preferred=null;
        if(archived!=null) {
            if(!(archived.opt("slot") instanceof String)||!(archived.opt("started_at") instanceof String))return false;
            slot=archived.getString("slot"); started=archived.getString("started_at"); preferred=numberId(archived.opt("id"));
            String key=preferred==null?record.optString("fingerprint",String.valueOf(ordinal)):preferred.toString();
            origin="v4/"+key+"/"+slot.length()+":"+slot+"/"+started;
        } else {
            slot=verifiedSlot!=null?verifiedSlot:row.opt("slot") instanceof String?row.getString("slot"):
                    row.opt("legacyIdentity") instanceof String?row.getString("legacyIdentity"):journal;
            started=play?rawStart(raw):popStart(row); origin="main";
        }
        Long present=mapped(db,journal,origin);
        boolean adoptMain=false;
        if(present==null&&archived!=null) {
            present=mapped(db,journal,"main");
            if(present!=null) {
                db.execSQL("UPDATE trace_session_links SET origin_key=? WHERE session_id=?",new Object[]{origin,present});
                adoptMain=true;
            }
        }
        // The saved body can group more than one historical occurrence. Its primary
        // display annotation must not overwrite those secondary historical rows on restore.
        boolean keepArchiveMetadata=archived!=null&&(literalArchive||(!editing&&ordinal>0));
        Object base=archived==null?null:archiveCell(archived.opt("annotation_json"));
        if(present!=null) {
            try(Cursor c=db.rawQuery("SELECT slot, started_at FROM sessions WHERE id=?", new String[]{present.toString()})) {
                if(!c.moveToFirst())throw JournalData.invalid();
                if(archived==null) {
                    String priorStart=c.getString(1);
                    boolean recovered=!editing&&!play&&priorStart.isEmpty()&&!started.isEmpty()
                            &&row.optJSONObject("pop")!=null&&!row.getJSONObject("pop").isNull("start_time");
                    if(!recovered||verifiedSlot==null)slot=c.getString(0);
                    JSONObject popData=row.optJSONObject("pop");
                    boolean oldProjection=!play&&popData!=null&&LegacyJournal.priorPopDate(popData.opt("start_time"),priorStart);
                    if(!recovered&&!oldProjection)started=priorStart;
                }
            }
            if(editing||archived==null||(keepArchiveMetadata&&!adoptMain))base=readCell(db,present,"annotation_json",StandardCharsets.UTF_8);
        }
        String comparison=started;
        if(!editing && archived!=null && started.isEmpty() && !play && row.optJSONObject("pop")!=null) comparison=popStart(row);
        ContentValues values=new ContentValues();
        values.put("source",device); values.put("slot",slot); values.put("started_at",started);
        cell(values,"duration_s",archived!=null?archived.opt("duration_s"):row.opt("seconds"));
        cell(values,"stroke_count",archived!=null?archived.opt("stroke_count"):row.opt("shots"));
        cell(values,"play_log",raw); cell(values,"pop_json",pop);
        Object projected = keepArchiveMetadata ? base : annotation(row,base,comparison,editing);
        cell(values,"annotation_json",projected);
        boolean rebuild=play&&(present==null||adoptMain);
        if(play&&present!=null&&!rebuild) {
            SQLiteStatement check=db.compileStatement("SELECT play_log IS ? FROM sessions WHERE id=?");
            try {check.bindBlob(1,raw);check.bindLong(2,present);rebuild=check.simpleQueryForLong()!=1;}
            finally {check.close();}
        }
        long id;
        if(present==null) {
            id=insertCore(db,values,preferred);
            link(db,id,journal,origin);
        } else {
            id=present;
            if(db.update("sessions",values,"id=?",new String[]{present.toString()})!=1)throw JournalData.invalid();
        }
        if(rebuild) storeStrokes(db,id,record==null?null:record.optJSONArray("play_strokes"),raw);
        return true;
    }

    private static Charset encoding(SQLiteDatabase db) throws Exception {
        try(Cursor c=db.rawQuery("PRAGMA encoding",null)) {
            if(!c.moveToFirst() || !JournalData.choice(c.getString(0),"UTF-8","UTF-16LE","UTF-16BE","UTF-16le","UTF-16be"))throw JournalData.schema();
            return Charset.forName(c.getString(0));
        }
    }

    /** Read oversized JSON/raw cells without ever putting an entire source cell in a CursorWindow. */
    static Object readCell(SQLiteDatabase db,long id,String column,Charset charset) throws Exception {
        if(!JournalData.choice(column,"play_log","pop_json","annotation_json"))throw JournalData.schema();
        String type;
        int size;
        try(Cursor c=db.rawQuery("SELECT typeof("+column+"),length(CAST("+column+" AS BLOB)) FROM sessions WHERE id=?",new String[]{String.valueOf(id)})) {
            if(!c.moveToFirst())throw JournalData.invalid();
            type=c.getString(0);
            if(type.equals("null"))return null;
            long length=c.getLong(1);
            if(length<0||length>JournalData.ROW_BYTES)throw JournalData.limit();
            size=(int)length;
        }
        byte[] result=new byte[size];
        int at=0;
        String query="SELECT substr(CAST("+column+" AS BLOB),?,?) FROM sessions WHERE id=?";
        while(at<size) {
            try(Cursor c=db.rawQuery(query,new String[]{String.valueOf(at+1),String.valueOf(CHUNK),String.valueOf(id)})) {
                if(!c.moveToFirst())throw JournalData.invalid();
                byte[] part=c.getBlob(0);
                if(part==null||part.length==0||part.length>size-at)throw JournalData.invalid();
                System.arraycopy(part,0,result,at,part.length); at+=part.length;
            }
        }
        if(type.equals("blob"))return result;
        String text=new String(result,charset);
        if(type.equals("text"))return text;
        if(type.equals("integer"))return Long.valueOf(text);
        if(type.equals("real"))return Double.valueOf(text);
        throw JournalData.schema();
    }

    private static long copySession(SQLiteDatabase source,SQLiteDatabase target,long oldId,Charset charset) throws Exception {
        ContentValues values=new ContentValues();
        String[] small={"source","slot","started_at","duration_s","stroke_count"};
        try(Cursor c=source.query("sessions",small,"id=?",new String[]{String.valueOf(oldId)},null,null,null)) {
            if(!c.moveToFirst())throw JournalData.schema();
            for(int i=0;i<small.length;i++)cell(values,small[i],scalar(c,i));
        }
        for(String key:new String[]{"play_log","pop_json","annotation_json"})cell(values,key,readCell(source,oldId,key,charset));
        long id=insertCore(target,values,oldId);
        SQLiteStatement insert=target.compileStatement(STROKE_INSERT);
        try(Cursor rows=source.query("play_strokes",STROKE,"session_id=?",new String[]{String.valueOf(oldId)},null,null,"ordinal")) {
            insert.bindLong(1,id);
            while(rows.moveToNext()) {
                for(int i=0;i<STROKE.length;i++)bind(insert,i+2,scalar(rows,i));
                insert.executeInsert();
            }
        } finally {insert.close();}
        return id;
    }

    /** Called only for a newly inserted journal ID, immediately after its saved body, within the restore transaction. */
    static void restoreCore(SQLiteDatabase source,SQLiteDatabase target,String journalId) throws Exception {
        if(!LegacyJournal.table(source,"trace_session_links"))return;
        Charset charset=encoding(source);
        target.execSQL("DELETE FROM sessions WHERE id IN (SELECT session_id FROM trace_session_links WHERE journal_id=?)",new Object[]{journalId});
        try(Cursor c=source.rawQuery("SELECT session_id,origin_key FROM trace_session_links WHERE journal_id=? ORDER BY session_id",new String[]{journalId})) {
            while(c.moveToNext()) {
                long id=copySession(source,target,c.getLong(0),charset);
                link(target,id,journalId,c.getString(1));
            }
        }
    }

    /** The destination has the same saved bodies and starts without relational rows. */
    static void copyCore(SQLiteDatabase source,SQLiteDatabase target) throws Exception {
        if(!LegacyJournal.table(source,"sessions"))return;
        Charset charset=encoding(source);
        try(Cursor c=source.rawQuery("SELECT s.id,l.journal_id,l.origin_key FROM sessions s LEFT JOIN trace_session_links l ON l.session_id=s.id ORDER BY s.id",null)) {
            while(c.moveToNext()) {
                long original=c.getLong(0);
                long id=copySession(source,target,original,charset);
                if(id!=original)throw JournalData.invalid();
                if(!c.isNull(1))link(target,id,c.getString(1),c.getString(2));
            }
        }
        try(Cursor c=source.rawQuery("SELECT identity FROM sync_exclusions ORDER BY identity",null)) {
            while(c.moveToNext())originalExclusion(target,c.getString(0));
        }
        try(Cursor c=source.rawQuery("SELECT name FROM completed_imports ORDER BY name",null)) {
            while(c.moveToNext())target.execSQL("INSERT OR IGNORE INTO completed_imports(name) VALUES(?)",new Object[]{c.getString(0)});
        }
        adoptRevision(source,target);
    }

    static void adoptRevision(SQLiteDatabase source,SQLiteDatabase target) throws Exception {
        if(!LegacyJournal.table(source,"journal_state"))return;
        try(Cursor c=source.rawQuery("SELECT revision FROM journal_state WHERE id=1",null)) {
            if(c.moveToFirst()&&c.getType(0)==Cursor.FIELD_TYPE_INTEGER)target.execSQL("UPDATE journal_state SET revision=? WHERE id=1",new Object[]{c.getLong(0)});
        }
    }
}
