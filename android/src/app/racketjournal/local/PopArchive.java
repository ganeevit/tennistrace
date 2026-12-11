package app.racketjournal.local;

import android.database.Cursor;
import android.database.sqlite.SQLiteDatabase;
import org.json.JSONArray;
import org.json.JSONObject;
import java.nio.charset.Charset;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/** Reader for an explicitly selected wristband activity archive. Its profile/device tables are never opened. */
final class PopArchive {
    private PopArchive() {}

    private static boolean measurement(String name) {
        if (!name.matches("[a-z][a-z0-9_]{0,79}")) return false;
        if (JournalData.choice(name, "local_id", "start_time", "duration_time", "total_shot_count", "remove_state", "motions", "strokes", "tags", "rate", "effective_playing_time", "activity_level")) return true;
        return name.matches("(?:(?:avg|max|min|total|effective|best|forehand|backhand|serves?|smash|volley|drop|racket|swing|entity|activity|statistics|motion|shot|playing|time|speed|score|spin|style|smoothness|intensity|power|piq|rally|count|distribution|effect|json)_)*(?:avg|max|min|forehand|backhand|serves?|smash|volley|rally|rate|time|duration|speed|score|spin|style|smoothness|intensity|power|count|distribution|json)");
    }

    static void read(SQLiteDatabase db, JournalStore.Batch batch) throws Exception {
        if (!LegacyJournal.table(db, "tb_activities")) throw JournalData.schema();
        List<String> names = new ArrayList<>();
        try (Cursor c = db.rawQuery("PRAGMA table_info(tb_activities)", null)) {
            while (c.moveToNext()) {
                String name = c.getString(1);
                if (measurement(name)) names.add(name);
                if (names.size() > 160) throw JournalData.limit();
            }
        }
        if (!names.contains("start_time") || !names.contains("local_id")) throw JournalData.schema();
        Charset encoding;
        try (Cursor c = db.rawQuery("PRAGMA encoding",null)) {
            if (!c.moveToFirst()) throw JournalData.schema();
            encoding = Charset.forName(c.getString(0));
        }
        ArchiveLocator locator=ArchiveLocator.forTable(db,"tb_activities");
        StringBuilder sql = new StringBuilder("SELECT 0");
        for (String name : names) {
            String col = "\"" + name + "\"";
            sql.append(",typeof(").append(col).append("),length(cast(").append(col).append(" AS blob)),CASE WHEN length(cast(")
                    .append(col).append(" AS blob))<=2048 THEN ").append(col).append(" ELSE NULL END");
        }
        sql.append(locator.projection).append(" FROM tb_activities ORDER BY local_id,start_time,").append(locator.order);
        Map<String,Integer> occurrences = new HashMap<>();
        try (Cursor c = db.rawQuery(sql.toString(),null)) {
            int scanned = 0;
            while (c.moveToNext()) {
                if (++scanned > JournalData.MAX_SESSIONS) throw JournalData.limit();
                int stateIndex = names.indexOf("remove_state");
                if (stateIndex >= 0) {
                    int index = 3 + 3*stateIndex;
                    if (c.getType(index) != Cursor.FIELD_TYPE_INTEGER || c.getLong(index) != 0) { batch.changes.skipped++; continue; }
                }
                JSONObject activity = new JSONObject();
                ArchiveLocator.Ref rowid = locator.at(c,1+3*names.size());
                long total = 0;
                for (int i=0; i<names.size(); i++) {
                    String key = names.get(i); int index = 1+3*i;
                    String type = c.getString(index); long length = c.getLong(index+1);
                    total += length;
                    if (total > JournalData.ROW_BYTES) throw JournalData.limit();
                    Object value;
                    if (length <= 2048) value = LegacyJournal.cell(c,index+2);
                    else {
                        byte[] bytes = LegacyJournal.columnBytes(db, "tb_activities", "\""+key+"\"", rowid,length);
                        if ("text".equals(type)) value = new String(bytes,encoding);
                        else if ("blob".equals(type)) value = new JSONObject().put("encoding","base64").put("data",android.util.Base64.encodeToString(bytes,android.util.Base64.NO_WRAP));
                        else throw JournalData.schema();
                    }
                    activity.put(key,value);
                }
                // An unfinished row without any saved duration or stroke measurement has no verified activity.
                boolean duration = JournalData.number(activity.opt("duration_time"),Double.MAX_VALUE);
                boolean shots = JournalData.number(activity.opt("total_shot_count"),Double.MAX_VALUE);
                if (!duration && !shots) { batch.changes.skipped++; continue; }
                String id = "pop-" + LegacyJournal.occurrenceHash(activity,activity,occurrences);
                String raw = activity.toString();
                JSONObject row = new JSONObject().put("id",id).put("device","POP").put("started",JSONObject.NULL)
                        .put("seconds",JSONObject.NULL).put("shots",JSONObject.NULL).put("strokes",new JSONArray());
                JSONObject record = new JSONObject().put("table","tb_activities").put("activity",JournalData.object(raw,JournalData.ROW_BYTES))
                        .put("fingerprint",LegacyJournal.hash(raw.getBytes(StandardCharsets.UTF_8)));
                row.put("legacyRecords",new JSONArray().put(record));
                if (!activity.isNull("local_id")) row.put("legacyIdentity","pop/"+activity.optString("local_id", ""));
                LegacyJournal.pop(row,activity,batch.changes);
                batch.write(row,true,false);
            }
        }
    }
}
