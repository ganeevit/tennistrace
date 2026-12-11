package app.racketjournal.local;

import android.database.Cursor;
import android.database.sqlite.SQLiteDatabase;
import android.util.Base64;
import java.nio.charset.StandardCharsets;
import org.json.JSONArray;
import org.json.JSONObject;

/** Records which exact PLAY payload first matched a complete historical exclusion.
 * The marker remains the user's exclusion. Deleting it also revokes the associated proof. */
final class PlayExclusions {
    static final String FIELD="playExclusionProofs";
    private PlayExclusions() {}

    static void create(SQLiteDatabase db) {
        db.execSQL("CREATE TABLE IF NOT EXISTS play_exclusion_proofs(marker TEXT PRIMARY KEY NOT NULL REFERENCES deleted_sessions(id) ON DELETE CASCADE,"+
                "play_id TEXT NOT NULL,ambiguous INTEGER NOT NULL CHECK(ambiguous IN (0,1)))");
        db.execSQL("CREATE INDEX IF NOT EXISTS trace_play_file_header ON sessions(hex(substr(play_log,1,61))) WHERE source='play'");
    }

    static void observe(SQLiteDatabase db,String marker,String id,String raw) throws Exception {
        if(marker==null) return;
        try(Cursor excluded=db.rawQuery("SELECT 1 FROM deleted_sessions WHERE id=?",new String[]{marker})) {
            if(!excluded.moveToFirst()) return;
        }
        byte[] file=Base64.decode(raw,Base64.DEFAULT);
        StringBuilder header=new StringBuilder(122);
        for(int i=0;i<61;i++){int v=file[i]&255;header.append("0123456789ABCDEF".charAt(v>>>4)).append("0123456789ABCDEF".charAt(v&15));}
        boolean conflict=false;
        try(Cursor stored=db.rawQuery("SELECT id FROM sessions WHERE source='play' AND hex(substr(play_log,1,61))=?",new String[]{header.toString()})) {
            while(stored.moveToNext()) {
                Object value=NormalizedJournal.readCell(db,stored.getLong(0),"play_log",StandardCharsets.UTF_8);
                if(value instanceof byte[]) {
                    byte[] other=(byte[])value;
                    if(!java.util.Arrays.equals(file,other) && marker.equals(LegacyMarks.play(other,true))) { conflict=true;break; }
                }
            }
        }
        remember(db,marker,id,conflict);
    }

    static void remember(SQLiteDatabase db,String marker,String id,boolean ambiguous) throws Exception {
        if (marker==null || !LegacyMarks.completeMarker(marker) || !id.matches("play-[0-9a-f]{64}")) return;
        // A zero-event marker describes every protected byte, including its computable checksum.
        String reconstructed=LegacyMarks.reconstructedId(marker);
        if (reconstructed!=null && !reconstructed.equals(id)) return;
        db.execSQL("INSERT OR IGNORE INTO play_exclusion_proofs(marker,play_id,ambiguous) "+
                "SELECT id,?,? FROM deleted_sessions WHERE id=?",new Object[]{id,ambiguous?1:0,marker});
        db.execSQL("UPDATE play_exclusion_proofs SET ambiguous=1 WHERE marker=? AND ambiguous=0 AND (play_id<>? OR ?=1)",
                new Object[]{marker,id,ambiguous?1:0});
    }

    static boolean confirmed(SQLiteDatabase db,String marker,String id) {
        if (marker==null) return false;
        try (Cursor c=db.rawQuery("SELECT 1 FROM play_exclusion_proofs p JOIN deleted_sessions d ON d.id=p.marker "+
                "WHERE p.marker=? AND p.play_id=? AND p.ambiguous=0",new String[]{marker,id})) { return c.moveToFirst(); }
    }

    static void copy(SQLiteDatabase from,SQLiteDatabase to) throws Exception {
        if (!LegacyJournal.table(from,"play_exclusion_proofs")) return;
        try (Cursor c=from.rawQuery("SELECT marker,play_id,ambiguous FROM play_exclusion_proofs",null)) {
            int n=0;
            while(c.moveToNext()) {
                if (++n>200000) throw JournalData.limit();
                if(c.getType(0)!=Cursor.FIELD_TYPE_STRING || c.getType(1)!=Cursor.FIELD_TYPE_STRING
                        || c.getType(2)!=Cursor.FIELD_TYPE_INTEGER) throw JournalData.schema();
                add(to,c.getString(0),c.getString(1),c.getLong(2));
            }
        }
    }

    static void exportJson(SQLiteDatabase db,JSONObject extras) throws Exception {
        extras.remove(FIELD);
        JSONArray rows=new JSONArray();
        try (Cursor c=db.rawQuery("SELECT marker,play_id,ambiguous FROM play_exclusion_proofs ORDER BY marker",null)) {
            while(c.moveToNext()) {
                if(rows.length()>=200000)throw JournalData.limit();
                rows.put(new JSONArray().put(c.getString(0)).put(c.getString(1)).put(c.getInt(2)));
            }
        }
        if (rows.length()>0) extras.put(FIELD,rows);
    }

    static void importJson(SQLiteDatabase db,Object value) throws Exception {
        if(value==null) return;
        if(!(value instanceof JSONArray)) throw JournalData.invalid();
        JSONArray rows=(JSONArray)value;
        if(rows.length()>200000)throw JournalData.limit();
        for(int i=0;i<rows.length();i++) {
            JSONArray row=rows.optJSONArray(i);
            if(row==null || row.length()!=3 || !(row.get(0) instanceof String) || !(row.get(1) instanceof String)
                    || !(row.get(2) instanceof Number) || (((Number)row.get(2)).doubleValue()!=0 && ((Number)row.get(2)).doubleValue()!=1))
                throw JournalData.invalid();
            add(db,row.getString(0),row.getString(1),row.getInt(2));
        }
    }

    private static void add(SQLiteDatabase db,String marker,String id,long ambiguous) throws Exception {
        if(marker.length()>180 || !LegacyMarks.completeMarker(marker) || !id.matches("play-[0-9a-f]{64}") || (ambiguous!=0 && ambiguous!=1))
            throw JournalData.invalid();
        remember(db,marker,id,ambiguous==1);
    }
}
