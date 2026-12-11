package app.racketjournal.local;

import android.content.Context;
import android.database.Cursor;
import android.database.sqlite.SQLiteDatabase;
import android.net.Uri;
import android.util.Base64;
import android.util.Log;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.math.BigDecimal;
import java.nio.charset.Charset;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.HashMap;
import java.util.HashSet;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

final class LegacyJournal {
    static final String BASE_TAG="journal.sqlite:v1";
    static final String MARKS_TAG="journal.sqlite:v2-exclusions";
    static final String TAG="journal.sqlite:v4-core";
    static final long FILE_LIMIT = 512L * JournalData.MIB;
    private static final String[] STROKE_KEYS = {"session_id", "ordinal", "elapsed_s", "stroke_code", "impact_zone", "spin_type", "spin_percent", "speed_percent", "speed_kmh", "pitch_raw", "roll_raw", "spin_rpm"};
    private static final String[] SESSION_KEYS = {"id", "source", "slot", "started_at", "duration_s", "stroke_count"};

    private LegacyJournal() {}

    static JournalStore.Changes installed(Context ctx, JournalStore store) throws Exception {
        File old = ctx.getDatabasePath("journal.sqlite");
        if (!old.isFile() || store.completed(TAG)) return null;
        File scratch = Files.createTempDirectory(ctx.getCacheDir().toPath(), "trace-archive-").toFile();
        try {
            // SQLite may maintain its own WAL side files on open. Only our private snapshot is ever opened.
            long left = FILE_LIMIT;
            for (String suffix : new String[]{"", "-wal", "-shm", "-journal"}) {
                File from = new File(old.getPath() + suffix);
                if (!from.isFile()) continue;
                try (InputStream input = new FileInputStream(from)) {
                    left -= copy(input, new File(scratch, "archive.sqlite" + suffix), left);
                }
            }
            return store.restore(new File(scratch, "archive.sqlite"), TAG);
        } finally { cleanup(scratch); }
    }

    static JournalStore.Changes selected(Context ctx, JournalStore store, Uri uri, boolean popOnly) throws Exception {
        File scratch = Files.createTempDirectory(ctx.getCacheDir().toPath(), "trace-archive-").toFile();
        try {
            File db = new File(scratch, "archive.sqlite");
            try (InputStream in = ctx.getContentResolver().openInputStream(uri)) {
                if (in == null) throw JournalData.invalid();
                copy(in, db, FILE_LIMIT);
            }
            return popOnly ? store.restorePop(db) : store.restore(db, null);
        } finally { cleanup(scratch); }
    }

    private static long copy(InputStream input, File file, long left) throws IOException {
        long total = 0;
        byte[] buffer = new byte[65536];
        try (FileOutputStream out = new FileOutputStream(file)) {
            int n;
            while ((n = input.read(buffer)) != -1) {
                if (n == 0) continue;
                total += n;
                if (total > left) throw JournalData.limit();
                out.write(buffer, 0, n);
            }
        }
        return total;
    }

    private static void cleanup(File dir) {
        File[] children = dir.listFiles();
        if (children != null) for (File child : children) {
            if (!child.delete() && child.exists()) Log.w("TennisTrace", "Could not clear private temporary archive");
        }
        if (!dir.delete() && dir.exists()) Log.w("TennisTrace", "Temporary archive directory remains in cache");
    }

    static void readExclusions(SQLiteDatabase db,JournalStore.Batch batch) throws Exception {
        if (!table(db,"sync_exclusions")) return;
        try (Cursor c=db.rawQuery("SELECT identity FROM sync_exclusions ORDER BY identity",null)) {
            int count=0;
            while (c.moveToNext()) {
                if (++count>200000) throw JournalData.limit();
                if (c.getType(0)!=Cursor.FIELD_TYPE_STRING) throw JournalData.schema();
                String literal=JournalData.marker(c.getString(0));
                JournalStore.importMarker(batch.db,literal);
                NormalizedJournal.originalExclusion(batch.db,literal);
            }
        }
        JournalStore.boundMarks(batch.db);
    }

    static void read(SQLiteDatabase db, JournalStore.Batch batch, boolean explicit) throws Exception {
        readExclusions(db,batch);
        readRows(db,batch,explicit,false);
    }

    static void readUnlinked(SQLiteDatabase db,JournalStore.Batch batch) throws Exception {
        readRows(db,batch,true,true);
    }

    private static void readRows(SQLiteDatabase db,JournalStore.Batch batch,boolean explicit,boolean unlinked) throws Exception {
        if (!table(db, "sessions")) throw JournalData.schema();
        boolean hasStrokes = table(db, "play_strokes");
        Set<Long> ambiguous = new HashSet<>();
        String only=unlinked ? " WHERE NOT EXISTS (SELECT 1 FROM trace_session_links l WHERE l.session_id=sessions.id)" : "";
        try(Cursor shape=db.rawQuery("SELECT id,source,slot,started_at,duration_s,stroke_count,play_log,pop_json,annotation_json FROM sessions LIMIT 0",null)){
            shape.moveToFirst();
        }
        try (Cursor c = db.rawQuery("SELECT count(*) FROM sessions"+only, null)) {
            if (!c.moveToFirst() || c.getLong(0) > JournalData.MAX_SESSIONS) throw JournalData.limit();
            if (c.getLong(0)==0) return;
        }
        if (hasStrokes) {
            try (Cursor c = db.rawQuery("SELECT id FROM sessions WHERE lower(source)=? AND typeof(id)='integer' GROUP BY id HAVING count(*)>1", new String[]{"play"})) {
                while (c.moveToNext()) ambiguous.add(c.getLong(0));
            }
        }
        Charset encoding;
        try (Cursor c = db.rawQuery("PRAGMA encoding", null)) {
            if (!c.moveToFirst() || !JournalData.choice(c.getString(0), "UTF-8", "UTF-16le", "UTF-16be", "UTF-16LE", "UTF-16BE")) throw JournalData.schema();
            encoding = Charset.forName(c.getString(0));
        }
        ArchiveLocator locator=ArchiveLocator.forTable(db,"sessions");
        Set<String> columns=new HashSet<>();
        try (Cursor c=db.rawQuery("PRAGMA table_info(sessions)",null)) { while (c.moveToNext()) columns.add(c.getString(1).toLowerCase(Locale.ROOT)); }
        String annotationColumn=columns.contains("annotation_json") ? "annotation_json" : "NULL";
        String popData=columns.contains("pop_json") ? "pop_json" : "NULL";
        String query = "SELECT 0, id, source, slot, started_at, duration_s, stroke_count, "
                + "typeof(play_log), length(cast(play_log AS blob)), typeof("+popData+"), length(cast("+popData+" AS blob)), "
                + "typeof("+annotationColumn+"), length(cast("+annotationColumn+" AS blob))"+locator.projection+" FROM sessions"+only+" ORDER BY id,"+locator.order;
        Map<String, Integer> occurrences = new HashMap<>();
        try (Cursor sessions = db.rawQuery(query, null); StrokeRows strokeRows = new StrokeRows(db, hasStrokes)) {
            while (sessions.moveToNext()) {
                JSONObject source = new JSONObject();
                for (int i = 0; i < SESSION_KEYS.length; i++) source.put(SESSION_KEYS[i], cell(sessions, i + 1));
                String device = source.optString("source", "").toUpperCase(Locale.ROOT);
                if (!JournalData.choice(device, "PLAY", "POP")) throw JournalData.schema();
                ArchiveLocator.Ref rowid = locator.at(sessions,13);
                byte[] blob = null;
                if (!"null".equals(sessions.getString(7))) {
                    if (!"blob".equals(sessions.getString(7))) throw JournalData.schema();
                    blob = bytes(db, "play_log", rowid, sessions.getLong(8));
                }
                source.put("pop_json", archiveValue(db, "pop_json", rowid, sessions.getString(9), sessions.getLong(10), encoding));
                source.put("annotation_json", archiveValue(db, "annotation_json", rowid, sessions.getString(11), sessions.getLong(12), encoding));
                String rawHash = blob == null ? null : hash(blob);
                source.put("play_log", blob == null ? JSONObject.NULL : new JSONObject()
                        .put("encoding", "base64").put("sessionField", "raw").put("sha256", rawHash));

                Object archivedPop = "POP".equals(device) ? optionalJson(source.opt("pop_json"), batch.changes) : null;
                String id;
                if ("PLAY".equals(device) && blob != null) id = "play-" + rawHash;
                else {
                    // The archive id can repeat between storage slots or be missing. Exclude editable annotations.
                    JSONObject occurrence = new JSONObject();
                    for (String key : SESSION_KEYS) occurrence.put(key, source.get(key));
                    occurrence.put("pop_json", source.get("pop_json")).put("play_log", source.get("play_log"));
                    String digest = occurrenceHash(archivedPop, occurrence, occurrences);
                    id = ("POP".equals(device) ? "pop-" : "play-legacy-") + digest;
                }
                JSONObject row = new JSONObject().put("id", id).put("device", device)
                        .put("started", textOrNull(source.opt("started_at")))
                        .put("seconds", numberOrNull(source.opt("duration_s")))
                        .put("shots", numberOrNull(source.opt("stroke_count"))).put("strokes", new JSONArray());
                if (blob != null) row.put("raw", Base64.encodeToString(blob, Base64.NO_WRAP));
                JSONObject record = new JSONObject().put("session", source);
                if ("PLAY".equals(device) && hasStrokes && sessions.getType(1) == Cursor.FIELD_TYPE_INTEGER) {
                    long key = sessions.getLong(1);
                    JSONArray raw = strokeRows.forSession(key);
                    record.put("play_strokes", raw);
                    if (ambiguous.contains(key)) record.put("ambiguousStrokeOwner", true);
                }
                if ("POP".equals(device)) pop(row, archivedPop, batch.changes);
                Object annotation = optionalJson(source.opt("annotation_json"), batch.changes);
                if (annotation instanceof JSONObject) annotations(row, (JSONObject) annotation);
                record.put("fingerprint", hash(record.toString().getBytes(StandardCharsets.UTF_8)));
                row.put("legacyRecords", new JSONArray().put(record));
                batch.write(row, true, explicit, true);
            }
        }
    }

    static boolean table(SQLiteDatabase db, String name) throws JournalData.Fault {
        try (Cursor c = db.rawQuery("SELECT type, rootpage FROM sqlite_master WHERE name=? COLLATE NOCASE", new String[]{name})) {
            if (!c.moveToFirst()) return false;
            if (!"table".equals(c.getString(0)) || c.getLong(1) <= 0) throw JournalData.schema();
            return true;
        }
    }

    private static final class StrokeRows implements AutoCloseable {
        final Cursor cursor;
        Long cachedId;
        JSONArray cached;
        StrokeRows(SQLiteDatabase db, boolean available) {
            cursor = available ? db.rawQuery("SELECT " + String.join(",", STROKE_KEYS)
                    + " FROM play_strokes WHERE typeof(session_id)='integer' ORDER BY session_id,ordinal", null) : null;
            if (cursor != null) {
                try { cursor.moveToFirst(); } catch (RuntimeException e) { cursor.close(); throw e; }
            }
        }
        JSONArray forSession(long id) throws Exception {
            if (cachedId != null && cachedId.longValue() == id) return cached;
            cachedId = id;
            cached = new JSONArray();
            if (cursor == null) return cached;
            while (!cursor.isAfterLast() && cursor.getLong(0) < id) cursor.moveToNext();
            int size = 0;
            while (!cursor.isAfterLast() && cursor.getLong(0) == id) {
                JSONObject stroke = new JSONObject();
                for (int i = 0; i < STROKE_KEYS.length; i++) stroke.put(STROKE_KEYS[i], cell(cursor, i));
                size += stroke.toString().getBytes(StandardCharsets.UTF_8).length;
                if (size > JournalData.ROW_BYTES || cached.length() >= JournalData.MAX_STROKES) throw JournalData.limit();
                cached.put(stroke);
                cursor.moveToNext();
            }
            return cached;
        }
        @Override public void close() { if (cursor != null) cursor.close(); }
    }

    static Object cell(Cursor c, int i) throws JSONException {
        switch (c.getType(i)) {
            case Cursor.FIELD_TYPE_NULL: return JSONObject.NULL;
            case Cursor.FIELD_TYPE_INTEGER: return c.getLong(i);
            case Cursor.FIELD_TYPE_FLOAT:
                double d = c.getDouble(i);
                return Double.isFinite(d) ? d : new JSONObject().put("sqliteReal", String.valueOf(d));
            case Cursor.FIELD_TYPE_BLOB: return taggedBlob(c.getBlob(i));
            default: return c.getString(i);
        }
    }

    private static JSONObject taggedBlob(byte[] value) throws JSONException {
        return new JSONObject().put("encoding", "base64").put("data", Base64.encodeToString(value, Base64.NO_WRAP));
    }

    private static Object archiveValue(SQLiteDatabase db, String column, ArchiveLocator.Ref id, String type, long len, Charset encoding) throws Exception {
        if ("null".equals(type)) return JSONObject.NULL;
        byte[] value = bytes(db, column, id, len);
        if ("blob".equals(type)) return taggedBlob(value);
        if ("text".equals(type)) return new String(value, encoding);
        String number = new String(value, encoding);
        if ("integer".equals(type)) return Long.valueOf(number);
        if ("real".equals(type)) return Double.valueOf(number);
        throw JournalData.schema();
    }

    // Column names originate exclusively from the three literal call sites in this adapter.
    private static byte[] bytes(SQLiteDatabase db, String column, ArchiveLocator.Ref row, long len) throws Exception {
        return columnBytes(db, "sessions", column, row, len);
    }

    static byte[] columnBytes(SQLiteDatabase db, String table, String column, ArchiveLocator.Ref row, long len) throws Exception {
        if (len < 0 || len > JournalData.ROW_BYTES) throw JournalData.limit();
        byte[] value = new byte[(int) len];
        int offset = 0;
        while (offset < len) {
            try (Cursor c = db.rawQuery("SELECT substr(cast(" + column + " AS blob),?,?) FROM " + table + " WHERE "+row.where,
                    row.params(offset+1,131072))) {
                if (!c.moveToFirst()) throw JournalData.schema();
                byte[] part = c.getBlob(0);
                if (part == null || part.length == 0 || part.length > len - offset) throw JournalData.schema();
                System.arraycopy(part, 0, value, offset, part.length);
                offset += part.length;
            }
        }
        return value;
    }

    static String hash(byte[] value) throws Exception {
        return hex(MessageDigest.getInstance("SHA-256").digest(value));
    }

    private static String hex(byte[] digest) {
        char[] result = new char[digest.length * 2];
        String hex = "0123456789abcdef";
        for (int i = 0; i < digest.length; i++) {
            result[2 * i] = hex.charAt((digest[i] & 255) >>> 4);
            result[2 * i + 1] = hex.charAt(digest[i] & 15);
        }
        return new String(result);
    }

    private static Object numberOrNull(Object n) { return JournalData.number(n, Double.MAX_VALUE) ? n : JSONObject.NULL; }
    private static Object textOrNull(Object s) { return s instanceof String && !((String) s).trim().isEmpty() ? s : JSONObject.NULL; }

    private static Object optionalJson(Object data, JournalStore.Changes changes) {
        if (!(data instanceof String) || ((String) data).trim().isEmpty()) return null;
        try { return JournalData.parse((String) data, JournalData.ROW_BYTES); }
        catch (IOException | JSONException | RuntimeException e) { changes.opaqueJson++; return null; }
    }

    private static void annotations(JSONObject to, JSONObject from) throws JSONException {
        to.put("annotation", from);
        if (from.opt("started") instanceof String) to.put("started",from.getString("started"));
        for (String key : new String[]{"score", "surface", "format", "feeling", "indoors", "doubles", "editedAt"}) {
            Object value = from.opt(key);
            if (value instanceof String || value instanceof Boolean || value instanceof Number) to.put(key, value);
        }
        Object fav = from.has("favorite") ? from.opt("favorite") : from.opt("isFavorite");
        if (fav instanceof Boolean) to.put("favorite", fav);
        else if (fav instanceof Number && (((Number) fav).doubleValue() == 0 || ((Number) fav).doubleValue() == 1))
            to.put("favorite", ((Number) fav).doubleValue() == 1);
        Object mode = from.has("mode") ? from.opt("mode") : from.opt("kind");
        if (JournalData.choice(mode, "match", "training")) to.put("mode", mode);
        Object notes = from.has("notes") ? from.opt("notes") : from.opt("note");
        if (notes instanceof String) to.put("notes", notes);
        if (JournalData.choice(from.opt("format"),"singles","doubles")) to.put("matchFormat",from.getString("format"));
        else if (from.opt("doubles") instanceof Boolean) to.put("matchFormat",from.getBoolean("doubles")?"doubles":"singles");
        if (JournalData.choice(from.opt("place"),"indoor","outdoor")) to.put("venue",from.getString("place"));
        else if (from.opt("indoors") instanceof Boolean) to.put("venue",from.getBoolean("indoors")?"indoor":"outdoor");
        if ("other".equals(from.opt("surface"))) to.put("surface","otherSurface");
        if ("tough".equals(from.opt("feeling"))) to.put("feeling","difficult");
        JSONArray sets = from.optJSONArray("sets");
        if (sets==null && from.opt("score") instanceof String) {
            sets=new JSONArray();
            for (String token:from.getString("score").trim().split("\\s*[,;]\\s*|\\s+(?=\\d+\\s*[-:–])")) {
                if (!SET_SCORE.matcher(token).matches()) continue;
                JSONObject set=new JSONObject().put("score",token);
                for (String role:new String[]{"partner","opponent","opponent2"}) if(from.opt(role) instanceof String)set.put(role,from.get(role));
                sets.put(set);
            }
        }
        if (sets == null) return;
        JSONArray valid = new JSONArray();
        for (int i = 0; i < sets.length(); i++) {
            JSONObject set = sets.optJSONObject(i);
            if (set == null) continue;
            Object us = set.opt("us"), them = set.opt("them");
            if (!JournalData.number(us, 99) || !JournalData.number(them, 99) ||
                    ((Number)us).doubleValue()!=((Number)us).intValue() || ((Number)them).doubleValue()!=((Number)them).intValue()) {
                Object old = set.opt("score");
                if (!(old instanceof String)) continue;
                Matcher parsed = SET_SCORE.matcher((String) old);
                if (!parsed.matches()) continue;
                us = Integer.valueOf(parsed.group(1)); them = Integer.valueOf(parsed.group(2));
            }
            JSONObject score = new JSONObject().put("us", us).put("them", them);
            java.util.Iterator<String> extra = set.keys();
            while (extra.hasNext()) {
                String key = extra.next();
                if (!JournalData.choice(key, "us", "them", "partner", "opponent", "opponent2")) score.put(key,set.get(key));
            }
            for (String key : new String[]{"partner", "opponent", "opponent2"}) if (set.opt(key) instanceof String) score.put(key, set.get(key));
            valid.put(score);
        }
        if (valid.length() > 0 || sets.length() == 0) to.put("sets", valid);
    }

    private static final Pattern SET_SCORE=Pattern.compile("^\\s*(\\d{1,2})\\s*[-:–]\\s*(\\d{1,2})(?:\\s*\\(\\d{1,2}\\))?\\s*$");

    static String popDate(Object value) {
        if (!(value instanceof Number) && !(value instanceof String)) return null;
        try {
            long stamp=new BigDecimal(value.toString().trim()).longValueExact();
            if(stamp<=0 || stamp>253402300799999L) return null;
            return Instant.ofEpochMilli(stamp<10000000000L?stamp*1000:stamp).toString();
        } catch (NumberFormatException | ArithmeticException e) { return null; }
    }

    static boolean priorPopDate(Object value,String date) {
        if(value instanceof String) return value.equals(date);
        if(!(value instanceof Number)||date.isEmpty())return false;
        try { return Instant.ofEpochMilli(((Number)value).longValue()).equals(Instant.parse(date)); }
        catch (java.time.DateTimeException e) { return false; }
    }

    static boolean repairPopDate(JSONObject row) throws JSONException {
        JSONObject pop=row.optJSONObject("pop");
        if(!"POP".equals(row.opt("device"))||pop==null||!row.isNull("popWire")||!row.isNull("challenge"))return false;
        JSONArray edits=row.optJSONArray("journalEditedFields");
        if(edits!=null)for(int i=0;i<edits.length();i++)if("started".equals(edits.opt(i)))return false;
        for(String key:new String[]{"annotation","legacyAnnotation"}){
            JSONObject note=row.optJSONObject(key);
            if(note!=null&&note.opt("started") instanceof String)return false;
        }
        Object raw=pop.opt("start_time");
        String corrected=popDate(raw),current=row.opt("started") instanceof String?row.getString("started"):null;
        if(current==null?corrected==null||!(raw instanceof String):current.equals(corrected)||!priorPopDate(raw,current))return false;
        if(corrected!=null&&current!=null)try{
            if(Instant.parse(corrected).equals(Instant.parse(current)))return false;
        }catch(java.time.DateTimeException ignored){}
        row.put("started",corrected==null?JSONObject.NULL:corrected);
        return true;
    }

    static String occurrenceHash(Object data, JSONObject fallback, Map<String,Integer> occurrences) throws Exception {
        MessageDigest sha = MessageDigest.getInstance("SHA-256");
        JSONObject item = data instanceof JSONObject ? (JSONObject)data : null;
        if (item != null && !item.isNull("local_id") && !item.isNull("start_time")) {
            field(sha, "pop-occurrence-v1");
            for (String key : new String[]{"local_id","start_time","duration_time","total_shot_count"}) {
                Object v = item.opt(key);
                field(sha, v == null || v == JSONObject.NULL ? null : scalar(v));
            }
        } else {
            field(sha, "pop-content-v1");
            Object basis = item != null && item.length()>0 ? item : data instanceof JSONArray ? data : fallback;
            canonical(sha,basis,0);
        }
        String digest = hex(sha.digest());
        Integer previous = occurrences.get(digest);
        int rank = previous == null ? 0 : previous;
        occurrences.put(digest, rank + 1);
        return rank == 0 ? digest : hash((digest + "/" + rank).getBytes(StandardCharsets.US_ASCII));
    }

    private static String scalar(Object value) {
        return value instanceof Number ? new java.math.BigDecimal(value.toString()).stripTrailingZeros().toPlainString() : String.valueOf(value);
    }
    private static void integer(MessageDigest sha, int n) {
        sha.update((byte)(n>>>24)); sha.update((byte)(n>>>16)); sha.update((byte)(n>>>8)); sha.update((byte)n);
    }
    private static void field(MessageDigest sha,String value) {
        if (value == null) { integer(sha,-1); return; }
        byte[] encoded = value.getBytes(StandardCharsets.UTF_8);
        integer(sha,encoded.length); sha.update(encoded);
    }
    private static void canonical(MessageDigest sha,Object value,int depth) throws Exception {
        if (depth > 48) throw JournalData.limit();
        if (value == null || value == JSONObject.NULL) { field(sha,"z"); return; }
        if (value instanceof JSONArray) {
            JSONArray array = (JSONArray)value;
            field(sha,"a"); integer(sha,array.length());
            for (int i=0;i<array.length();i++) canonical(sha,array.get(i),depth+1);
        } else if (value instanceof JSONObject) {
            JSONObject obj=(JSONObject)value;
            java.util.ArrayList<String> keys = new java.util.ArrayList<>();
            java.util.Iterator<String> it=obj.keys();
            while (it.hasNext()) keys.add(it.next());
            java.util.Collections.sort(keys);
            field(sha,"o"); integer(sha,keys.size());
            for (String key:keys) {
                Object child=obj.get(key);
                if ((key.endsWith("_json") || "motions".equals(key)) && child instanceof String) {
                    String text=((String)child).trim();
                    if (text.startsWith("{") || text.startsWith("[")) {
                        Object decoded=optionalJson(text,new JournalStore.Changes());
                        if (decoded instanceof JSONArray || decoded instanceof JSONObject) child=decoded;
                    }
                }
                field(sha,key); canonical(sha,child,depth+1);
            }
        } else {
            field(sha,value instanceof Boolean ? "b" : value instanceof Number ? "n" : "s");
            field(sha,scalar(value));
        }
    }

    static void pop(JSONObject row, Object data, JournalStore.Changes changes) throws Exception {
        if (data instanceof JSONObject) {
            JSONObject item = (JSONObject) data;
            java.util.ArrayList<String> decodedKeys = new java.util.ArrayList<>();
            java.util.Iterator<String> it = item.keys();
            while (it.hasNext()) {
                String k = it.next();
                if ((k.endsWith("_json") || "motions".equals(k)) && item.opt(k) instanceof String) decodedKeys.add(k);
            }
            for (String k : decodedKeys) {
                Object parsed = optionalJson(item.opt(k), changes);
                if (parsed instanceof JSONObject || parsed instanceof JSONArray) item.put(k, parsed);
            }
            row.put("pop", item);
            Object time = item.opt("start_time"), duration = item.opt("duration_time");
            if (row.isNull("started")) {
                String date=popDate(time);
                if(date!=null)row.put("started",date);
            }
            if (row.isNull("seconds") && JournalData.number(duration, Double.MAX_VALUE)) row.put("seconds", ((Number)duration).doubleValue()/1000.0);
            if (row.isNull("shots")) quantity(row, "shots", item, Double.MAX_VALUE, "total_shot_count");
            quantity(row, "archivedPiq", item, Double.MAX_VALUE, "archivedPiq", "piqScore", "piq_score", "piq");
            JSONArray strokes = item.optJSONArray("motions");
            if (strokes == null) strokes = item.optJSONArray("strokes");
            if (strokes != null) row.put("strokes", normalizedStrokes(strokes, true));
        } else if (data instanceof JSONArray) {
            JSONArray list = (JSONArray) data;
            JSONArray normalized = normalizedStrokes(list, true);
            boolean identified = false;
            for (int i = 0; i < normalized.length(); i++) if (normalized.getJSONObject(i).length() > 0) { identified = true; break; }
            if (identified) row.put("strokes", normalized);
        }
    }

    private static JSONArray normalizedStrokes(JSONArray fields, boolean textual) throws Exception {
        if (fields.length() > JournalData.MAX_STROKES) throw JournalData.limit();
        JSONArray out = new JSONArray();
        for (int i = 0; i < fields.length(); i++) {
            JSONObject f = fields.optJSONObject(i);
            JSONObject p = new JSONObject();
            if (f != null) {
                quantity(p, "at", f, Double.MAX_VALUE, "at", "elapsed_s");
                quantity(p, "speedKmh", f, Double.MAX_VALUE, "speedKmh", "speed_kmh");
                quantity(p, "spinPct", f, 100, "spinPct", "spin_percent");
                if (textual) {
                    quantity(p, "powerPct", f, 100, "powerPct");
                    quantity(p, "racketSpeed", f, Double.MAX_VALUE, "speed");
                    quantity(p, "racketSpeedKmh", f, Double.MAX_VALUE, "racketSpeedKmh", "racket_speed_kmh", "speed");
                    quantity(p, "smoothness", f, Double.MAX_VALUE, "smoothness");
                    Object effect=f.opt("effect");
                    if (effect instanceof Number && Double.isFinite(((Number)effect).doubleValue())) p.put("effect",effect);
                    Object spin = f.opt("spin");
                    if ("FLAT".equals(spin)) p.put("spin", "flat");
                    if ("LIFTED".equals(spin)) p.put("spin", "topspin");
                    if ("SLICED".equals(spin)) p.put("spin", "slice");
                    label(p, "kind", f, new String[]{"kind", "shot", "stroke_type", "stroke"}, "forehand", "backhand", "serve", "volley", "smash");
                    label(p, "spin", f, new String[]{"spin", "spin_type"}, "flat", "slice", "topspin", "withSpin");
                    label(p, "zone", f, new String[]{"zone", "impact_zone"}, "center", "head", "handle", "left", "right");
                }
            }
            out.put(p);
        }
        return out;
    }

    private static void quantity(JSONObject out, String key, JSONObject src, double max, String... names) throws JSONException {
        for (String name : names) if (JournalData.number(src.opt(name), max)) { out.put(key, src.get(name)); return; }
    }

    private static void label(JSONObject out, String key, JSONObject src, String[] names, String... labels) throws JSONException {
        for (String name : names) if (JournalData.choice(src.opt(name), labels)) { out.put(key, src.get(name)); return; }
    }
}
