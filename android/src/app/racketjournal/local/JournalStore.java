package app.racketjournal.local;

import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.database.sqlite.SQLiteDatabase;
import android.database.sqlite.SQLiteOpenHelper;
import android.util.Log;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;
import java.io.File;
import java.nio.charset.StandardCharsets;
import java.util.HashSet;
import java.util.Iterator;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.Map;
import java.util.Set;

final class JournalStore extends SQLiteOpenHelper {
    private static final String TABLE = "saved_sessions";
    private static final String RECEIPT_PART = "SELECT substr(body,?,?) FROM transfer_info WHERE id=?";
    private static final int CHUNK = 128 * 1024;
    private static JournalStore instance;
    private final Context app;

    static synchronized JournalStore get(Context context) {
        if (instance == null) instance = new JournalStore(context.getApplicationContext());
        return instance;
    }

    private JournalStore(Context context) {
        super(context, "trace-07.db", null, 4, db -> Log.e("TennisTrace", "Journal integrity check failed"));
        app=context.getApplicationContext();
    }

    @Override public void onConfigure(SQLiteDatabase db) {
        super.onConfigure(db);
        db.setForeignKeyConstraintsEnabled(true);
    }

    @Override public void onCreate(SQLiteDatabase db) {
        try { NormalizedJournal.create(db,app); }
        catch (Exception e) { throw new android.database.sqlite.SQLiteException("Could not initialize the journal schema",e); }
    }

    @Override public void onUpgrade(SQLiteDatabase db,int before,int after) {
        onCreate(db);
        if (before>=4) return;
        try (Cursor c=db.rawQuery("SELECT id,length(body),substr(body,1,?) FROM saved_sessions ORDER BY id",new String[]{String.valueOf(CHUNK)})) {
            while (c.moveToNext()) NormalizedJournal.put(db,JournalData.object(body(db,c),JournalData.ROW_BYTES),false);
        } catch (Exception e) { throw new android.database.sqlite.SQLiteException("Could not migrate the existing local journal",e); }
    }

    @Override public void onOpen(SQLiteDatabase db) {
        super.onOpen(db);
        if (db.isReadOnly()) return;
        db.beginTransaction();
        try (Cursor mark=db.rawQuery("SELECT 1 FROM completed_imports WHERE name=?",new String[]{"journal-body-events-v6"})) {
            PlayExclusions.create(db);
            if (!mark.moveToFirst()) {
                java.util.ArrayList<String> ids=new java.util.ArrayList<>();
                try (Cursor c=db.rawQuery("SELECT id FROM saved_sessions ORDER BY id",null)) {
                    while(c.moveToNext()){if(ids.size()>=JournalData.MAX_SESSIONS)throw JournalData.limit();ids.add(c.getString(0));}
                }
                for(String id:ids)repairStored(db,id);
                db.execSQL("INSERT OR IGNORE INTO completed_imports(name) VALUES(?)",new Object[]{"journal-body-events-v6"});
            }
            db.setTransactionSuccessful();
        } catch(Exception e) { throw new android.database.sqlite.SQLiteException("Could not restore journal measurements",e); }
        finally { db.endTransaction(); }
    }

    private static void repairBody(SQLiteDatabase db,Cursor c) throws Exception {
        JSONObject row=JournalData.object(body(db,c),JournalData.ROW_BYTES);
        if(!c.getString(0).equals(row.opt("id")))throw JournalData.invalid();
        boolean changed=PlayJournalEvents.repair(row,db);
        if("POP".equals(row.opt("device"))){
            changed=LegacyJournal.repairPopDate(row)||changed;
            NormalizedJournal.repairPopProjection(db,row);
        }
        if(!changed)return;
        JournalData.validate(row);
        byte[] bytes=row.toString().getBytes(StandardCharsets.UTF_8);
        if(bytes.length>JournalData.ROW_BYTES)throw JournalData.limit();
        ContentValues repaired=new ContentValues();repaired.put("body",bytes);
        if(db.update(TABLE,repaired,"id=?",new String[]{c.getString(0)})!=1)throw JournalData.invalid();
    }

    private static void repairStored(SQLiteDatabase db,String id) throws Exception {
        try(Cursor c=db.rawQuery("SELECT id,length(body),substr(body,1,?) FROM saved_sessions WHERE id=?",new String[]{String.valueOf(CHUNK),id})) {
            if(c.moveToFirst())repairBody(db,c);
        }
    }

    static final class Changes {
        int added, merged, skipped, unchanged, opaqueJson;
        final Set<String> savedIds = new LinkedHashSet<>(), deletedIds = new LinkedHashSet<>(), verifiedRawIds = new LinkedHashSet<>();
        final Set<String> idleReceipts = new HashSet<>();
        final Set<String> newIds = new LinkedHashSet<>(), existingIds = new LinkedHashSet<>(), verifiedDeletedIds = new LinkedHashSet<>(), idleIds = new LinkedHashSet<>();
        final Set<String> updatedIds = new LinkedHashSet<>();
        final Map<String,String> journalIds = new LinkedHashMap<>();
        JSONObject json() throws JSONException {
            return new JSONObject().put("read", added + merged + skipped).put("added", added)
                    .put("merged", merged).put("skipped", skipped).put("unchanged",unchanged).put("opaqueJson", opaqueJson);
        }
        JSONObject receipt() throws JSONException {
            return json().put("durable",true).put("savedIds",new JSONArray(savedIds)).put("deletedIds",new JSONArray(deletedIds)).put("verifiedRawIds",new JSONArray(verifiedRawIds))
                    .put("newIds",new JSONArray(newIds)).put("existingIds",new JSONArray(existingIds)).put("updatedIds",new JSONArray(updatedIds))
                    .put("journalIds",new JSONObject(journalIds)).put("verifiedDeletedIds",new JSONArray(verifiedDeletedIds)).put("idleIds",new JSONArray(idleIds));
        }
    }

    private static final class Saved {
        final JSONObject row;
        final int length;
        Saved(JSONObject row, int length) { this.row = row; this.length = length; }
    }

    // Android's CursorWindow is smaller than a long session. Read UTF-8 bytes in bounded pieces.
    private static String body(SQLiteDatabase db, Cursor cursor) throws Exception {
        return body(db,cursor,"SELECT substr(body, ?, ?) FROM saved_sessions WHERE id=?");
    }

    private static String body(SQLiteDatabase db, Cursor cursor, String readPart) throws Exception {
        String id = cursor.getString(0);
        long length = cursor.getLong(1);
        if (length <= 0 || length > JournalData.ROW_BYTES) throw JournalData.limit();
        byte[] all = new byte[(int) length];
        byte[] first = cursor.getBlob(2);
        if (first == null || first.length == 0 || first.length > all.length) throw JournalData.invalid();
        System.arraycopy(first, 0, all, 0, first.length);
        int offset = first.length;
        while (offset < all.length) {
            try (Cursor part = db.rawQuery(readPart, new String[]{String.valueOf(offset + 1), String.valueOf(CHUNK), id})) {
                if (!part.moveToFirst()) throw JournalData.invalid();
                byte[] bytes = part.getBlob(0);
                if (bytes == null || bytes.length == 0 || bytes.length > all.length - offset) throw JournalData.invalid();
                System.arraycopy(bytes, 0, all, offset, bytes.length);
                offset += bytes.length;
            }
        }
        return new String(all, StandardCharsets.UTF_8);
    }

    synchronized String listReply() throws Exception {
        SQLiteDatabase db = getReadableDatabase();
        StringBuilder json = new StringBuilder("{\"ok\":true,\"value\":[");
        db.beginTransactionNonExclusive();
        try (Cursor cursor = db.rawQuery("SELECT id, length(body), substr(body,1,?) FROM saved_sessions ORDER BY id",
                new String[]{String.valueOf(CHUNK)})) {
            int count = 0;
            long total = 0;
            while (cursor.moveToNext()) {
                total += cursor.getLong(1);
                if (++count > JournalData.MAX_SESSIONS || total > JournalData.JOURNAL_BYTES) throw JournalData.limit();
                if (count > 1) json.append(',');
                json.append(body(db, cursor));
            }
            db.setTransactionSuccessful();
        } finally {
            db.endTransaction();
        }
        return json.append("]}").toString();
    }

    private static String wireAlias(JSONObject row,String fallback) {
        JSONObject wire=row.optJSONObject("popWire");
        if (wire==null || !wire.optBoolean("complete") || wire.optInt("receivedMotions",0)<1
                || !row.optString("sensorKey", "").matches("sensor-[0-9a-f]{64}")
                || !wire.optString("motionEvidence", "").matches("[0-9a-f]{64}")) return fallback;
        String alias=wire.optString("undatedId", "");
        return alias.matches("pop-[0-9a-f]{64}") ? alias : fallback;
    }

    static final class Batch {
        final SQLiteDatabase db;
        LegacySlotLookup slotLookup;
        boolean fromSensor;
        Set<String> verifiedMembers = java.util.Collections.emptySet();
        final Changes changes = new Changes();
        final Map<String,String> storedAs = new LinkedHashMap<>();
        final Map<String,String> checkedPlay = new LinkedHashMap<>();
        private long bytes, count;

        Batch(SQLiteDatabase db) throws Exception {
            this.db = db;
            try (Cursor c = db.rawQuery("SELECT count(*), coalesce(sum(length(body)), 0) FROM saved_sessions", null)) {
                if (!c.moveToFirst()) throw JournalData.invalid();
                count = c.getLong(0);
                bytes = c.getLong(1);
            }
        }

        private Saved saved(String id) throws Exception {
            try (Cursor c = db.rawQuery("SELECT id, length(body), substr(body,1,?) FROM saved_sessions WHERE id=?",
                    new String[]{String.valueOf(CHUNK), id})) {
                if (!c.moveToFirst()) return null;
                return new Saved(JournalData.object(body(db, c), JournalData.ROW_BYTES), c.getInt(1));
            }
        }

        void write(JSONObject incoming, boolean restore, boolean explicit) throws Exception {
            write(incoming,restore,explicit,false);
        }

        void write(JSONObject incoming,boolean restore,boolean explicit,boolean literalArchive) throws Exception {
            PlayJournalEvents.repair(incoming,null);
            LegacyJournal.repairPopDate(incoming);
            JournalData.validate(incoming);
            String id = incoming.getString("id");
            String historic=verifyPlay(incoming,id);
            if (historic==null) historic=LegacyMarks.pop(incoming);
            if (historic!=null) incoming.put("legacyIdentity",historic);
            String selectedSlot=slotLookup==null ? null : slotLookup.find(incoming);
            Saved old=saved(id);
            String alias=wireAlias(incoming,id);
            String[] identities={id,alias,historic==null?id:historic,selectedSlot==null?id:selectedSlot};
            if (explicit) db.delete("deleted_sessions", "id IN (?,?,?,?)", identities);
            else if (old==null) try (Cursor mark = db.rawQuery("SELECT 1 FROM deleted_sessions WHERE id IN (?,?,?,?)",identities)) {
                if (mark.moveToFirst()) {
                    if (fromSensor && checkedPlay.containsKey(id)) PlayExclusions.observe(db,checkedPlay.get(id),id,incoming.getString("raw"));
                    changes.skipped++; changes.deletedIds.add(id); return;
                }
            }
            if (fromSensor && old == null && idleInHistory(incoming)) {
                // verifyPlay already checked the SHA and event count. Keep the receipt out of workout tables.
                saveIdle(db, incoming);
                changes.savedIds.add(id);
                changes.idleReceipts.add(id);
                changes.skipped++;
                return;
            }
            if (restore && old == null) old = recoverUndated(incoming,id);
            if (restore && old == null && alias.equals(id)) old = alreadyDated(incoming,id);
            JSONObject row = incoming;
            if (old != null) {
                changes.existingIds.add(id);
                if (!id.equals(old.row.getString("id"))) storedAs.put(id,old.row.getString("id"));
                if (!old.row.getString("device").equals(row.getString("device"))) throw JournalData.invalid();
                if (restore) {
                    if (!old.row.isNull("raw") && !incoming.isNull("raw") && !old.row.get("raw").equals(incoming.get("raw"))) verifyPlay(old.row,id);
                    if (!fillArchive(old.row, incoming)) {
                        changes.skipped++;
                        changes.unchanged++;
                        changes.savedIds.add(id);
                        return;
                    }
                    row = old.row;
                } else {
                    // Manual edits retain the original visibility decision for this saved session.
                    if (Boolean.TRUE.equals(old.row.opt("sensorIdle"))) row.put("sensorIdle", true);
                    else row.remove("sensorIdle");
                    // A client may edit a subset of a session. Preserve opaque fields, including its original file.
                    Iterator<String> keys = old.row.keys();
                    while (keys.hasNext()) {
                        String key = keys.next();
                        if ("sensorIdle".equals(key)) continue;
                        boolean editable = JournalData.choice(key, "favorite", "notes", "mode", "sets");
                        if (!row.has(key)) row.put(key, editable ? JSONObject.NULL : old.row.get(key));
                    }
                    if (!old.row.isNull("raw") && row.isNull("raw")) row.put("raw", old.row.get("raw"));
                    mergeRecords(row, old.row.optJSONArray("legacyRecords"));
                    mergeWireHistory(row,old.row.optJSONArray("popOtherArchives"));
                }
            }
            if (old!=null && !restore && old.row.toString().equals(row.toString())) {
                changes.skipped++; changes.savedIds.add(id); return;
            }
            PlayJournalEvents.repair(row,db);
            byte[] data = row.toString().getBytes(StandardCharsets.UTF_8);
            bytes += data.length - (old == null ? 0 : old.length);
            if (old == null) count++;
            if (data.length > JournalData.ROW_BYTES || bytes > JournalData.JOURNAL_BYTES || count > JournalData.MAX_SESSIONS) throw JournalData.limit();
            ContentValues values = new ContentValues();
            values.put("body", data);
            if (old == null) {
                values.put("id", id);
                db.insertOrThrow(TABLE, null, values);
                changes.added++;
                changes.newIds.add(id);
            } else {
                if (db.update(TABLE, values, "id=?", new String[]{row.getString("id")}) != 1) throw JournalData.invalid();
                changes.merged++;
            }
            NormalizedJournal.put(db,row,!restore,selectedSlot,literalArchive);
            changes.savedIds.add(id);
        }

        private String verifyPlay(JSONObject row,String id) throws Exception {
            if (!"PLAY".equals(row.opt("device")) || row.isNull("raw") || !id.matches("play-[0-9a-f]{64}")) {
                row.remove("sensorIdle"); return null;
            }
            String raw = row.getString("raw");
            if (raw.length() > JournalData.ROW_BYTES) throw JournalData.limit();
            byte[] data;
            try { data = android.util.Base64.decode(raw,android.util.Base64.DEFAULT); }
            catch (IllegalArgumentException e) { throw JournalData.invalid(); }
            if (!id.substring(5).equals(LegacyJournal.hash(data))) throw JournalData.invalid();
            if (row.has("sensorIdle") && (!Boolean.TRUE.equals(row.opt("sensorIdle")) || !verifiedIdle(data, verifiedMembers.contains(id)))) row.remove("sensorIdle");
            boolean covered=verifiedMembers.contains(id);
            String marker=LegacyMarks.play(data,covered);
            if (marker!=null || LegacyMarks.intact(data,covered)) checkedPlay.put(id,marker);
            else if (fromSensor) throw JournalData.invalid();
            return marker;
        }

        private Saved recoverUndated(JSONObject row,String id) throws Exception {
            JSONObject wire=row.optJSONObject("popWire"), pop=row.optJSONObject("pop");
            String key=row.optString("sensorKey", "");
            if (wire==null || pop==null || pop.isNull("start_time") || !wire.optBoolean("complete")
                    || wire.optInt("receivedMotions",0)<1 || !key.matches("sensor-[0-9a-f]{64}")) return null;
            String previous=wire.optString("undatedId", ""), evidence=wire.optString("motionEvidence", "");
            if (id.equals(previous) || !previous.matches("pop-[0-9a-f]{64}") || !evidence.matches("[0-9a-f]{64}")) return null;
            Saved candidate=saved(previous);
            if (candidate == null || !key.equals(candidate.row.opt("sensorKey"))) return null;
            JSONObject oldWire=candidate.row.optJSONObject("popWire"), oldPop=candidate.row.optJSONObject("pop");
            if (oldWire==null || oldPop==null || !oldPop.isNull("start_time") || !oldWire.optBoolean("complete")
                    || oldWire.optInt("receivedMotions",0)!=wire.optInt("receivedMotions",0)
                    || !previous.equals(oldWire.opt("undatedId")) || !evidence.equals(oldWire.opt("motionEvidence"))
                    || !wire.optString("recordId", "").equals(oldWire.optString("recordId", ""))) return null;
            ContentValues move=new ContentValues(); move.put("id",id);
            if (db.update(TABLE,move,"id=?",new String[]{previous})!=1) throw JournalData.invalid();
            storedAs.put(previous,id);
            candidate.row.put("id",id);
            return candidate;
        }

        private Saved alreadyDated(JSONObject row,String id) throws Exception {
            JSONObject wire=row.optJSONObject("popWire"), pop=row.optJSONObject("pop");
            if (wire==null || pop==null || !pop.isNull("start_time") || !id.equals(wireAlias(row,""))) return null;
            String fragment="\"undatedId\":\""+id+"\"";
            Saved match=null;
            try (Cursor c=db.rawQuery("SELECT id,length(body),substr(body,1,?) FROM saved_sessions WHERE instr(cast(body AS text),?)>0",
                    new String[]{String.valueOf(CHUNK),fragment})) {
                while (c.moveToNext()) {
                    JSONObject existing=JournalData.object(body(db,c),JournalData.ROW_BYTES);
                    JSONObject oldPop=existing.optJSONObject("pop"),oldWire=existing.optJSONObject("popWire");
                    if (oldPop==null || oldPop.isNull("start_time") || oldWire==null || !id.equals(wireAlias(existing,""))
                            || !row.optString("sensorKey", "").equals(existing.opt("sensorKey"))
                            || !wire.optString("motionEvidence", "").equals(oldWire.opt("motionEvidence"))
                            || wire.optInt("receivedMotions",0)!=oldWire.optInt("receivedMotions",0)
                            || !wire.optString("recordId", "").equals(oldWire.optString("recordId", ""))) continue;
                    if (match!=null) return null;
                    match=new Saved(existing,c.getInt(1));
                }
            }
            return match;
        }

        private boolean mergeWire(JSONObject row,JSONObject incoming) throws JSONException {
            JSONObject old=row.optJSONObject("popWire"), next=incoming.optJSONObject("popWire");
            JSONObject oldPop=row.optJSONObject("pop"), nextPop=incoming.optJSONObject("pop");
            boolean sameKey=row.optString("sensorKey", "").equals(incoming.optString("sensorKey", ""))
                    && !old.isNull("recordId") && old.optString("recordId").equals(next.optString("recordId",""));
            boolean redate=sameKey && oldPop!=null && nextPop!=null && oldPop.isNull("start_time") && !nextPop.isNull("start_time")
                    && old.optBoolean("complete") && next.optBoolean("complete") && old.optInt("receivedMotions",0)>0
                    && old.optString("motionEvidence", "").equals(next.optString("motionEvidence", ""));
            boolean promote=sameKey && ((!old.optBoolean("complete") && next.optBoolean("complete")) || redate);
            String current=row.optString("raw", ""), latest=incoming.optString("raw", "");
            if (current.equals(latest) && !promote) return false;
            JSONObject alternate=promote ? row : incoming;
            JSONArray history=row.optJSONArray("popOtherArchives");
            if (history==null) { history=new JSONArray(); row.put("popOtherArchives",history); }
            String retained=alternate.optString("raw", "");
            boolean has=false;
            for (int i=0;i<history.length();i++) {
                JSONObject item=history.optJSONObject(i);
                if (item!=null && retained.equals(item.opt("raw")) && item.optString("sensorKey", "").equals(alternate.optString("sensorKey", ""))) { has=true; break; }
            }
            if (!has && !current.equals(latest)) {
                JSONObject snapshot=new JSONObject();
                for (String k:new String[]{"raw","pop","popWire","sensorKey"}) if (alternate.has(k)) snapshot.put(k,alternate.get(k));
                history.put(snapshot);
            }
            if (promote) {
                changes.updatedIds.add(incoming.getString("id"));
                for (String k:new String[]{"raw","pop","popWire","strokes","shots","seconds"}) if (incoming.has(k)) row.put(k,incoming.get(k));
                if (row.isNull("started") && !incoming.isNull("started")) row.put("started",incoming.get("started"));
            }
            return promote || !has;
        }

        private boolean fillArchive(JSONObject row, JSONObject incoming) throws JSONException {
            boolean wire=row.optJSONObject("popWire")!=null && incoming.optJSONObject("popWire")!=null && !row.isNull("raw") && !incoming.isNull("raw");
            boolean changed=wire && mergeWire(row,incoming);
            Iterator<String> keys = incoming.keys();
            while (keys.hasNext()) {
                String key = keys.next();
                if (JournalData.choice(key, "legacyRecords", "strokes", "popOtherArchives", "sensorIdle")) continue;
                if (wire && JournalData.choice(key,"raw","pop","popWire","shots","seconds","sensorKey")) continue;
                // An explicitly cleared annotation remains null; a missing field can be recovered from a backup.
                if (row.has(key) && JournalData.choice(key, "favorite", "notes", "mode", "sets", "started", "score", "surface", "format", "feeling", "indoors", "doubles", "editedAt", "annotation")) continue;
                if (row.isNull(key) && !incoming.isNull(key)) {
                    row.put(key, incoming.get(key));
                    changed = true;
                }
            }
            JSONArray strokes = row.optJSONArray("strokes");
            JSONArray more = incoming.optJSONArray("strokes");
            if (!wire && more != null && more.length() > 0) {
                if (strokes == null || strokes.length() == 0) {
                    row.put("strokes", more);
                    changed = true;
                } else if (strokes.length() == more.length()) {
                    for (int i = 0; i < more.length(); i++) {
                        JSONObject stroke = strokes.getJSONObject(i);
                        JSONObject candidate = more.getJSONObject(i);
                        Iterator<String> fields = candidate.keys();
                        while (fields.hasNext()) {
                            String field = fields.next();
                            if (stroke.isNull(field) && !candidate.isNull(field)) {
                                stroke.put(field, candidate.get(field));
                                changed = true;
                            }
                        }
                    }
                }
            }
            if (mergeWireHistory(row,incoming.optJSONArray("popOtherArchives"))) changed=true;
            return mergeRecords(row, incoming.optJSONArray("legacyRecords")) || changed;
        }

        private boolean mergeWireHistory(JSONObject row,JSONArray more) throws JSONException {
            if (more==null || more.length()==0) return false;
            JSONArray history=row.optJSONArray("popOtherArchives");
            if (history==more) return false;
            if (history==null) { row.put("popOtherArchives",more); return true; }
            boolean changed=false;
            for (int i=0;i<more.length();i++) {
                JSONObject candidate=more.optJSONObject(i);
                if (candidate==null) continue;
                boolean seen=false;
                for (int j=0;j<history.length();j++) {
                    JSONObject existing=history.optJSONObject(j);
                    if (existing!=null && existing.optString("raw", "").equals(candidate.optString("raw", ""))
                            && existing.optString("sensorKey", "").equals(candidate.optString("sensorKey", ""))) { seen=true; break; }
                }
                if (!seen) { history.put(candidate); changed=true; }
            }
            return changed;
        }

        private boolean mergeRecords(JSONObject row, JSONArray more) throws JSONException {
            if (more == null || more.length() == 0) return false;
            JSONArray records = row.optJSONArray("legacyRecords");
            if (records == null) { row.put("legacyRecords", more); return true; }
            if (records == more) return false;
            Set<String> seen = new HashSet<>();
            for (int i = 0; i < records.length(); i++) seen.add(recordKey(records.get(i)));
            boolean changed = false;
            for (int i = 0; i < more.length(); i++) {
                Object record = more.get(i);
                if (seen.add(recordKey(record))) { records.put(record); changed = true; }
            }
            return changed;
        }

        private String recordKey(Object record) {
            if (record instanceof JSONObject) {
                Object digest = ((JSONObject) record).opt("fingerprint");
                if (digest instanceof String) return (String) digest;
            }
            return String.valueOf(record);
        }
    }

    private static final java.util.regex.Pattern NOTE_TEXT = java.util.regex.Pattern.compile("[^\\s\\p{Z}\\uFEFF]");
    private static boolean idleInHistory(JSONObject row) {
        Object notes = row.opt("notes");
        JSONArray sets = row.optJSONArray("sets");
        JSONArray edits = row.optJSONArray("journalEditedFields");
        for (String key : new String[]{"partner","opponent","opponent2","surface","venue","feeling"}) {
            if (row.opt(key) instanceof String && NOTE_TEXT.matcher(row.optString(key)).find()) return false;
        }
        return Boolean.TRUE.equals(row.opt("sensorIdle")) && (edits == null || edits.length() == 0)
                && !Boolean.TRUE.equals(row.opt("favorite")) && !"match".equals(row.opt("mode"))
                && (sets == null || sets.length() == 0) && (!(notes instanceof String) || !NOTE_TEXT.matcher((String)notes).find());
    }

    private static boolean verifiedIdle(byte[] raw, boolean verifiedMember) {
        return raw.length == 63 && raw[0] == 0x55 && raw[1] == 2 && raw[2] == 0 && raw[59] == 0 && raw[60] == 0
                && (verifiedMember || NormalizedJournal.rows(raw) == 0);
    }

    private static void saveIdle(SQLiteDatabase db, JSONObject row) throws Exception {
        byte[] data = row.toString().getBytes(StandardCharsets.UTF_8);
        if (data.length > JournalData.ROW_BYTES) throw JournalData.limit();
        db.execSQL("INSERT OR IGNORE INTO transfer_info(id,body) VALUES(?,?)", new Object[]{"idle:" + row.getString("id"), data});
    }

    private static void checkIdleLimit(SQLiteDatabase db) throws Exception {
        try (Cursor c = db.rawQuery("SELECT count(*),coalesce(sum(length(body)),0) FROM transfer_info WHERE id GLOB 'idle:play-*'", null)) {
            if (!c.moveToFirst() || c.getLong(0) > 200000 || c.getLong(1) > JournalData.JOURNAL_BYTES) throw JournalData.limit();
        }
    }

    private static void copyIdleReceipts(SQLiteDatabase from, SQLiteDatabase to) throws Exception {
        long size = 0;
        try (Cursor c = from.rawQuery("SELECT id,length(body),substr(body,1,?) FROM transfer_info WHERE id GLOB 'idle:play-*'",
                new String[]{String.valueOf(CHUNK)})) {
            while (c.moveToNext()) {
                size += c.getLong(1);
                if (size > JournalData.JOURNAL_BYTES) throw JournalData.limit();
                JSONObject row = JournalData.object(body(from, c, RECEIPT_PART), JournalData.ROW_BYTES);
                String id = row.getString("id");
                byte[] raw = android.util.Base64.decode(row.getString("raw"), android.util.Base64.DEFAULT);
                if (!("idle:" + id).equals(c.getString(0)) || !id.equals("play-" + LegacyJournal.hash(raw))
                        || !verifiedIdle(raw, true) || !idleInHistory(row)) throw JournalData.invalid();
                saveIdle(to, row);
            }
        }
        checkIdleLimit(to);
    }

    interface LegacySlotLookup { String find(JSONObject row); }
    private static boolean savedPopAlternate(JSONObject saved,JSONObject incoming) throws JSONException {
        JSONObject primary=saved.optJSONObject("popWire"), wire=incoming.optJSONObject("popWire");
        JSONArray history=saved.optJSONArray("popOtherArchives");
        if (primary==null || wire==null || history==null || wire.isNull("recordId")
                || !wire.optString("recordId").equals(primary.optString("recordId",""))) return false;
        for (int i=0;i<history.length();i++) {
            JSONObject item=history.optJSONObject(i);
            if (item!=null && incoming.getString("raw").equals(item.opt("raw"))
                    && incoming.getString("sensorKey").equals(item.opt("sensorKey"))) return true;
        }
        return false;
    }

    synchronized Changes put(JSONArray rows, boolean restore, boolean explicit) throws Exception {
        return put(rows,restore,explicit,null,null,null,false);
    }

    synchronized Changes put(JSONArray rows, boolean restore, boolean explicit, JSONObject extras, JSONArray deletedIds, LegacySlotLookup slotLookup, boolean fromSensor) throws Exception {
        if (rows == null) throw JournalData.invalid();
        if (rows.length() > JournalData.MAX_SESSIONS) throw JournalData.limit();
        SQLiteDatabase db = getWritableDatabase();
        db.beginTransaction();
        Changes result;
        Map<String,String> storedAs;
        Map<String,String> checkedPlay;
        try {
            Batch batch = new Batch(db);
            batch.slotLookup=slotLookup;
            batch.fromSensor = fromSensor;
            if (fromSensor) batch.verifiedMembers = PlayRadioArchive.verifyMembers(rows);
            for (int i = 0; i < rows.length(); i++) {
                JSONObject row = rows.optJSONObject(i);
                if (row == null) throw JournalData.invalid();
                batch.write(row, restore, explicit);
            }
            if (explicit) {
                if (extras!=null) mergeExtras(db,extras);
                if (deletedIds!=null) importMarks(db,deletedIds);
                if (extras!=null) PlayExclusions.importJson(db,extras.opt(PlayExclusions.FIELD));
            }
            result = batch.changes;
            storedAs = batch.storedAs;
            checkedPlay = batch.checkedPlay;
            if (!result.idleReceipts.isEmpty()) checkIdleLimit(db);
            db.setTransactionSuccessful();
        } finally { db.endTransaction(); }
        // Device release may rely on this separate read only after the actual SQLite commit returned.
        for (int i=0; restore && i<rows.length(); i++) {
            JSONObject row = rows.getJSONObject(i);
            String id = row.getString("id");
            String key = row.optString("sensorKey", "");
            if (!(row.opt("raw") instanceof String)) continue;
            boolean play="PLAY".equals(row.opt("device")) && id.matches("play-[0-9a-f]{64}");
            boolean pop="POP".equals(row.opt("device")) && key.matches("sensor-[0-9a-f]{64}");
            if (!play && !pop) continue;
            if (play && result.deletedIds.contains(id)) {
                if (!checkedPlay.containsKey(id)) continue;
                try (Cursor mark=db.rawQuery("SELECT 1 FROM deleted_sessions WHERE id=?",new String[]{id})) {
                    if (mark.moveToFirst() || PlayExclusions.confirmed(db,checkedPlay.get(id),id)) result.verifiedDeletedIds.add(id);
                }
                continue;
            }
            if (!result.savedIds.contains(id)) continue;
            if (result.idleReceipts.contains(id)) {
                try (Cursor c = db.rawQuery("SELECT id,length(body),substr(body,1,?) FROM transfer_info WHERE id=?",
                        new String[]{String.valueOf(CHUNK),"idle:" + id})) {
                    if (c.moveToFirst()) {
                        JSONObject saved = JournalData.object(body(db, c, RECEIPT_PART), JournalData.ROW_BYTES);
                        if (id.equals(saved.optString("id")) && row.getString("raw").equals(saved.optString("raw"))) {
                            result.verifiedRawIds.add(id);
                            result.idleIds.add(id);
                        }
                    }
                }
                continue;
            }
            String actual=storedAs.containsKey(id) ? storedAs.get(id) : id;
            try (Cursor c = db.rawQuery("SELECT id,length(body),substr(body,1,?) FROM saved_sessions WHERE id=?", new String[]{String.valueOf(CHUNK),actual})) {
                if (!c.moveToFirst()) continue;
                JSONObject saved = JournalData.object(body(db,c),JournalData.ROW_BYTES);
                if (!actual.equals(saved.opt("id")) || !row.get("device").equals(saved.opt("device")) || !(saved.opt("raw") instanceof String)) continue;
                if (pop && !key.equals(saved.opt("sensorKey"))) continue;
                if (!actual.equals(id) && (!pop || !id.equals(wireAlias(row,"")) || !id.equals(wireAlias(saved,"")))) continue;
                boolean same=row.get("raw").equals(saved.opt("raw"));
                if (play && !same) same=java.util.Arrays.equals(android.util.Base64.decode(row.getString("raw"),android.util.Base64.DEFAULT),
                        android.util.Base64.decode(saved.getString("raw"),android.util.Base64.DEFAULT));
                if (same && actual.equals(id)) {
                    result.verifiedRawIds.add(id);
                    if (play && idleInHistory(saved) && verifiedIdle(android.util.Base64.decode(saved.getString("raw"),android.util.Base64.DEFAULT), false)) result.idleIds.add(id);
                }
                // The input can be an undated replay archived inside a different, dated
                // journal row. It can open that workout, while erasure still requires
                // an exact primary raw archive under the incoming ID above.
                if (!result.idleIds.contains(id) && (same || (pop && savedPopAlternate(saved,row)))) result.journalIds.put(id,actual);
            }
        }
        result.updatedIds.retainAll(result.verifiedRawIds);
        return result;
    }

    synchronized void remove(JSONArray ids) throws Exception {
        if (ids == null) throw JournalData.invalid();
        if (ids.length() > JournalData.MAX_SESSIONS) throw JournalData.limit();
        SQLiteDatabase db = getWritableDatabase();
        db.beginTransaction();
        try {
            Batch batch=new Batch(db);
            for (int i = 0; i < ids.length(); i++) {
                String id = JournalData.id(ids.get(i));
                Saved row=batch.saved(id);
                if (row!=null) {
                    if ("PLAY".equals(row.row.opt("device")) && id.matches("play-[0-9a-f]{64}"))
                        db.delete("transfer_info","id=?",new String[]{"idle:"+id});
                    String historic=LegacyMarks.slot(row.row.opt("legacyIdentity"));
                    if (historic==null && "PLAY".equals(row.row.opt("device"))) historic=batch.verifyPlay(row.row,id);
                    if (historic==null) historic=LegacyMarks.pop(row.row);
                    if (historic!=null) db.execSQL("INSERT OR IGNORE INTO deleted_sessions(id) VALUES(?)",new Object[]{historic});
                    if ("PLAY".equals(row.row.opt("device")) && historic!=null && !row.row.isNull("raw")) {
                        String computed=batch.verifyPlay(row.row,id);
                        if (historic.equals(computed)) PlayExclusions.remember(db,computed,id,false);
                    }
                    if ("POP".equals(row.row.opt("device"))) {
                        try (Cursor slots=db.rawQuery("SELECT s.slot FROM sessions s JOIN trace_session_links l ON l.session_id=s.id WHERE l.journal_id=? AND s.source=?",new String[]{id,"pop"})) {
                            while (slots.moveToNext()) {
                                String slot=LegacyMarks.slot(slots.getString(0));
                                if (slot!=null) db.execSQL("INSERT OR IGNORE INTO deleted_sessions(id) VALUES(?)",new Object[]{slot});
                            }
                        }
                    }
                    String alias=wireAlias(row.row,id);
                    if (!alias.equals(id)) db.execSQL("INSERT OR IGNORE INTO deleted_sessions(id) VALUES(?)",new Object[]{alias});
                }
                db.delete(TABLE, "id=?", new String[]{id});
                db.execSQL("INSERT OR IGNORE INTO deleted_sessions(id) VALUES(?)", new Object[]{id});
            }
            boundMarks(db);
            db.setTransactionSuccessful();
        } finally { db.endTransaction(); }
    }

    static void boundMarks(SQLiteDatabase db) throws Exception {
        try (Cursor c = db.rawQuery("SELECT count(*),coalesce(sum(length(cast(id AS blob))),0) FROM deleted_sessions",null)) {
            if (!c.moveToFirst() || c.getLong(0) > 200000 || c.getLong(1) > 8*JournalData.MIB) throw JournalData.limit();
        }
    }

    private static JSONObject extras(SQLiteDatabase db) throws Exception {
        try (Cursor c=db.rawQuery("SELECT id,length(body),substr(body,1,?) FROM transfer_info WHERE id=?", new String[]{String.valueOf(CHUNK),"envelope"})) {
            if (!c.moveToFirst()) return new JSONObject();
            if (c.getLong(1)>8*JournalData.MIB) throw JournalData.limit();
            String json=body(db,c,"SELECT substr(body,?,?) FROM transfer_info WHERE id=?");
            return JournalData.object(json,8*JournalData.MIB);
        }
    }

    private static void mergeObject(JSONObject saved,JSONObject incoming,int depth) throws Exception {
        if (depth>48) throw JournalData.limit();
        Iterator<String> keys=incoming.keys();
        while (keys.hasNext()) {
            String key=keys.next();
            if (depth==0 && JournalData.choice(key,"format","version","sessions","deletedIds",PlayExclusions.FIELD)) continue;
            if (!saved.has(key)) saved.put(key,incoming.get(key));
            else if (saved.optJSONObject(key)!=null && incoming.optJSONObject(key)!=null) mergeObject(saved.getJSONObject(key),incoming.getJSONObject(key),depth+1);
        }
    }

    private static void mergeExtras(SQLiteDatabase db,JSONObject incoming) throws Exception {
        if (incoming.length()==0) return;
        JSONObject saved=extras(db);
        mergeObject(saved,incoming,0);
        byte[] bytes=saved.toString().getBytes(StandardCharsets.UTF_8);
        if (bytes.length>8*JournalData.MIB) throw JournalData.limit();
        ContentValues v=new ContentValues(); v.put("body",bytes);
        if (db.update("transfer_info",v,"id=?",new String[]{"envelope"})==0) {
            v.put("id","envelope"); db.insertOrThrow("transfer_info",null,v);
        }
    }

    static void importMarker(SQLiteDatabase db,String id) throws Exception {
        String strong=LegacyMarks.reconstructedId(id);
        String use=strong==null ? id : strong;
        db.execSQL("INSERT OR IGNORE INTO deleted_sessions(id) SELECT ? WHERE NOT EXISTS (SELECT 1 FROM saved_sessions WHERE id IN (?,?))",new Object[]{id,id,use});
        if (strong!=null) db.execSQL("INSERT OR IGNORE INTO deleted_sessions(id) SELECT ? WHERE NOT EXISTS (SELECT 1 FROM saved_sessions WHERE id=?)", new Object[]{strong,strong});
    }

    private static void importMarks(SQLiteDatabase db,JSONArray marks) throws Exception {
        if (marks.length()>200000) throw JournalData.limit();
        for (int i=0;i<marks.length();i++) {
            String id=JournalData.marker(marks.get(i));
            importMarker(db,id);
        }
        boundMarks(db);
    }

    synchronized JSONObject transferMeta() throws Exception {
        SQLiteDatabase db=getReadableDatabase();
        db.beginTransactionNonExclusive();
        try {
            JSONArray marks=new JSONArray();
            try (Cursor c=db.rawQuery("SELECT id FROM deleted_sessions ORDER BY id",null)) {
                while (c.moveToNext()) { if (marks.length()>=200000) throw JournalData.limit(); marks.put(c.getString(0)); }
            }
            JSONObject extra=extras(db);
            PlayExclusions.exportJson(db,extra);
            JSONObject value=new JSONObject().put("extras",extra).put("deletedIds",marks);
            db.setTransactionSuccessful();
            return value;
        } finally { db.endTransaction(); }
    }

    synchronized boolean completed(String tag) {
        try (Cursor c = getReadableDatabase().query("completed_imports", new String[]{"name"}, "name=?",
                new String[]{tag}, null, null, null)) { return c.moveToFirst(); }
    }

    synchronized void backup(File stage) throws Exception {
        SQLiteDatabase source = getWritableDatabase();
        int flags = SQLiteDatabase.CREATE_IF_NECESSARY | SQLiteDatabase.NO_LOCALIZED_COLLATORS;
        try (SQLiteDatabase out = SQLiteDatabase.openDatabase(stage.getPath(), null, flags,
                db -> Log.w("TennisTrace", "Could not prepare SQLite snapshot"))) {
            out.setForeignKeyConstraintsEnabled(true);
            out.disableWriteAheadLogging();
            try (Cursor mode = out.rawQuery("PRAGMA journal_mode=DELETE",null)) {
                if (!mode.moveToFirst() || !"delete".equalsIgnoreCase(mode.getString(0))) throw JournalData.invalid();
            }
            source.beginTransactionNonExclusive();
            try {
                out.beginTransaction();
                try {
                    NormalizedJournal.create(out,app);
                    PlayExclusions.create(out);
                    try (Cursor c = source.rawQuery("SELECT id,length(body),substr(body,1,?) FROM saved_sessions ORDER BY id", new String[]{String.valueOf(CHUNK)})) {
                        while (c.moveToNext()) {
                            ContentValues v = new ContentValues();
                            v.put("id", c.getString(0));
                            v.put("body", body(source, c).getBytes(StandardCharsets.UTF_8));
                            out.insertOrThrow(TABLE, null, v);
                        }
                    }
                    try (Cursor c = source.rawQuery("SELECT id FROM deleted_sessions", null)) {
                        while (c.moveToNext()) out.execSQL("INSERT INTO deleted_sessions(id) VALUES(?)", new Object[]{c.getString(0)});
                    }
                    mergeExtras(out,extras(source));
                    copyIdleReceipts(source,out);
                    PlayExclusions.copy(source,out);
                    NormalizedJournal.copyCore(source,out);
                    out.setVersion(4);
                    out.setTransactionSuccessful();
                } finally { out.endTransaction(); }
                source.setTransactionSuccessful();
            } finally { source.endTransaction(); }
        }
    }

    private static void restoreNative(SQLiteDatabase source, Batch batch) throws Exception {
        long total = 0;
        int count = 0;
        boolean hasCore=LegacyJournal.table(source,"sessions") && LegacyJournal.table(source,"trace_session_links");
        try (Cursor c = source.rawQuery("SELECT id,length(body),substr(body,1,?) FROM saved_sessions ORDER BY id", new String[]{String.valueOf(CHUNK)})) {
            while (c.moveToNext()) {
                total += c.getLong(1);
                if (++count > JournalData.MAX_SESSIONS || total > JournalData.JOURNAL_BYTES) throw JournalData.limit();
                JSONObject row = JournalData.object(body(source, c), JournalData.ROW_BYTES);
                if (!c.getString(0).equals(row.opt("id"))) throw JournalData.invalid();
                int prior=batch.changes.added;
                if(hasCore)PlayJournalEvents.repair(row,source);
                batch.write(row, true, true);
                if (hasCore && batch.changes.added>prior) {
                    NormalizedJournal.restoreCore(source,batch.db,row.getString("id"));
                    repairStored(batch.db,row.getString("id"));
                }
            }
        }
        if (hasCore) LegacyJournal.readUnlinked(source,batch);
        if (LegacyJournal.table(source,"transfer_info")) {
            mergeExtras(batch.db,extras(source));
            copyIdleReceipts(source,batch.db);
        }
        if (LegacyJournal.table(source, "deleted_sessions")) {
            try (Cursor c = source.rawQuery("SELECT id FROM deleted_sessions", null)) {
                int marks = 0;
                while (c.moveToNext()) {
                    if (++marks > 200000) throw JournalData.limit();
                    String id = JournalData.marker(c.getString(0));
                    importMarker(batch.db,id);
                }
                boundMarks(batch.db);
            }
        }
        if (LegacyJournal.table(source,"sync_exclusions")) LegacyJournal.readExclusions(source,batch);
        PlayExclusions.copy(source,batch.db);
    }

    synchronized Changes restorePop(File file) throws Exception {
        int flags = SQLiteDatabase.OPEN_READONLY | SQLiteDatabase.NO_LOCALIZED_COLLATORS;
        try (SQLiteDatabase source = SQLiteDatabase.openDatabase(file.getPath(), null, flags, db -> Log.w("TennisTrace", "Activity archive integrity check failed"))) {
            SQLiteDatabase target = getWritableDatabase();
            target.beginTransaction();
            try {
                Batch batch = new Batch(target);
                PopArchive.read(source, batch);
                target.setTransactionSuccessful();
                return batch.changes;
            } finally { target.endTransaction(); }
        }
    }

    private static void restoreImportNames(SQLiteDatabase source,SQLiteDatabase target) throws Exception {
        if (!LegacyJournal.table(source,"completed_imports")) return;
        int count=0,total=0;
        try (Cursor c=source.rawQuery("SELECT name FROM completed_imports ORDER BY name",null)) {
            while (c.moveToNext()) {
                if (c.getType(0)!=Cursor.FIELD_TYPE_STRING) throw JournalData.schema();
                String name=c.getString(0); total+=name.length();
                if (++count>20000 || total>JournalData.MIB) throw JournalData.limit();
                target.execSQL("INSERT OR IGNORE INTO completed_imports(name) VALUES(?)",new Object[]{name});
            }
        }
    }

    private static long revision(SQLiteDatabase db) throws Exception {
        if (!LegacyJournal.table(db,"journal_state")) return 0;
        try (Cursor c=db.rawQuery("SELECT revision FROM journal_state WHERE id=1",null)) { return c.moveToFirst() ? c.getLong(0) : 0; }
    }

    synchronized Changes restore(File copy, String tag) throws Exception {
        int flags = SQLiteDatabase.OPEN_READONLY | SQLiteDatabase.NO_LOCALIZED_COLLATORS;
        try (SQLiteDatabase source = SQLiteDatabase.openDatabase(copy.getPath(), null, flags,
                db -> Log.w("TennisTrace", "Archive integrity check failed"))) {
            SQLiteDatabase target = getWritableDatabase();
            target.beginTransaction();
            try {
                Batch batch = new Batch(target);
                if (tag == null || !completed(tag)) {
                    boolean supplemental=LegacyJournal.TAG.equals(tag) && (completed(LegacyJournal.BASE_TAG) || completed(LegacyJournal.MARKS_TAG));
                    boolean pristine=batch.count==0 && revision(target)==0;
                    if (supplemental) LegacyJournal.readExclusions(source,batch);
                    else if (LegacyJournal.table(source, TABLE)) {
                        restoreNative(source,batch);
                        // A foreign backup must never mark an unimported, existing local source as finished.
                        if (pristine && (tag!=null || !app.getDatabasePath("journal.sqlite").isFile() || completed(LegacyJournal.TAG))) restoreImportNames(source,target);
                    } else LegacyJournal.read(source, batch, tag == null);
                    if ((pristine || (supplemental && revision(target)<=revision(source))) && LegacyJournal.table(source,"journal_state")) NormalizedJournal.adoptRevision(source,target);
                    if (tag != null) {
                        ContentValues marker = new ContentValues();
                        marker.put("name", tag);
                        target.insertWithOnConflict("completed_imports",null,marker,SQLiteDatabase.CONFLICT_IGNORE);
                    }
                }
                target.setTransactionSuccessful();
                return batch.changes;
            } finally { target.endTransaction(); }
        }
    }
}
