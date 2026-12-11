package app.racketjournal.local;

import android.util.Base64;
import org.json.JSONArray;
import org.json.JSONObject;
import java.util.Collections;
import java.util.LinkedHashSet;
import java.util.Set;

final class PlayRadioArchive {
    private PlayRadioArchive() {}

    // A transfer can put one checksum on the physical file that holds several sessions.
    // Prove the common header and each exact member before accepting that checksum for any member.
    static Set<String> verifyMembers(JSONArray rows) throws Exception {
        if (rows.length() < 2) return Collections.emptySet();
        JSONObject first = rows.optJSONObject(0);
        if (first == null || !first.optBoolean("sourceChecksumVerified") || !first.has("sourceRaw"))
            return Collections.emptySet();

        byte[] file = Base64.decode(first.getString("sourceRaw"), Base64.DEFAULT);
        int end = file.length - 2;
        String fileId = first.optString("sourceFileId");
        if (end < 61 || file[0] != 0x55 || file[1] != 2 || file[2] != 0
                || LegacyMarks.crc(file, end) != u16(file, end) || !fileId.equals("play-" + LegacyJournal.hash(file)))
            throw JournalData.invalid();

        int position = 50;
        Set<String> verified = new LinkedHashSet<>();
        for (int i = 0; i < rows.length(); i++) {
            JSONObject row = rows.getJSONObject(i);
            if (position > file.length - 13 || !fileId.equals(row.optString("sourceFileId"))
                    || row.optInt("sourceFileIndex", -1) != i || row.optInt("sourceFileCount") != rows.length()
                    || row.optInt("sourceFileOffset", -1) != position) throw JournalData.invalid();
            int size = 13 + 13 * u16(file, position + 9);
            byte[] member = Base64.decode(row.getString("raw"), Base64.DEFAULT);
            if (size > file.length - position || member.length != 50 + size) throw JournalData.invalid();
            for (int j = 0; j < member.length; j++) {
                if (member[j] != file[j < 50 ? j : position + j - 50]) throw JournalData.invalid();
            }
            String id = "play-" + LegacyJournal.hash(member);
            if (!id.equals(row.optString("id"))) throw JournalData.invalid();
            verified.add(id);
            position += size;
        }
        if (position != file.length) throw JournalData.invalid();
        return verified;
    }

    private static int u16(byte[] data, int index) {
        return (data[index] & 255) | ((data[index + 1] & 255) << 8);
    }
}
