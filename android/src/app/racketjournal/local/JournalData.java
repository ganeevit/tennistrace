package app.racketjournal.local;

import android.util.JsonReader;
import android.util.JsonToken;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;
import java.io.IOException;
import java.io.StringReader;
import java.math.BigDecimal;
import java.util.Locale;

final class JournalData {
    static final int MIB = 1024 * 1024;
    static final int ROW_BYTES = 16 * MIB;
    static final int JOURNAL_BYTES = 32 * MIB;
    static final int REQUEST_CHARS = 48 * MIB;
    static final int MAX_SESSIONS = 20000;
    static final int MAX_STROKES = 100000;

    private JournalData() {}

    static String words(String en, String ru, String es) {
        String lang = Locale.getDefault().getLanguage();
        if ("ru".equals(lang)) return ru;
        if ("es".equals(lang)) return es;
        return en;
    }

    static final class Fault extends IOException {
        Fault(String message) { super(message); }
    }

    static Fault invalid() {
        return new Fault(words("Invalid journal data.", "Некорректные данные дневника.", "Los datos del diario no son válidos."));
    }

    static Fault limit() {
        return new Fault(words("The file or journal exceeds the local storage limit.", "Файл или дневник превышает ограничение локального хранилища.", "El archivo o el diario supera el límite de almacenamiento local."));
    }

    static Fault schema() {
        return new Fault(words("This SQLite backup has an unsupported journal format.", "Формат дневника в этой копии SQLite не поддерживается.", "El formato de este diario SQLite no es compatible."));
    }

    static JSONObject object(String input, int max) throws IOException, JSONException {
        Object result = parse(input, max);
        if (!(result instanceof JSONObject)) throw invalid();
        return (JSONObject) result;
    }

    static Object parse(String input, int max) throws IOException, JSONException {
        if (input == null || input.isEmpty()) throw invalid();
        if (input.length() > max) throw limit();
        try (JsonReader r = new JsonReader(new StringReader(input))) {
            r.setLenient(false);
            Object out = read(r, 0, new int[]{1500000});
            if (r.peek() != JsonToken.END_DOCUMENT) throw invalid();
            return out;
        }
    }

    // Bound nesting before allocating a recursive object from an untrusted transfer file.
    private static Object read(JsonReader r, int depth, int[] remaining) throws IOException, JSONException {
        if (depth > 48 || --remaining[0] < 0) throw limit();
        switch (r.peek()) {
            case BEGIN_OBJECT: {
                JSONObject obj = new JSONObject();
                r.beginObject();
                while (r.hasNext()) {
                    String key = r.nextName();
                    if (obj.length() >= 4096) throw limit();
                    if (obj.has(key)) throw invalid();
                    obj.put(key, read(r, depth + 1, remaining));
                }
                r.endObject();
                return obj;
            }
            case BEGIN_ARRAY: {
                JSONArray arr = new JSONArray();
                r.beginArray();
                while (r.hasNext()) {
                    if (arr.length() >= 200000) throw limit();
                    arr.put(read(r, depth + 1, remaining));
                }
                r.endArray();
                return arr;
            }
            case STRING: return r.nextString();
            case BOOLEAN: return r.nextBoolean();
            case NULL: r.nextNull(); return JSONObject.NULL;
            case NUMBER: {
                String number = r.nextString();
                if (number.length() > 128) throw limit();
                try {
                    return Long.valueOf(number);
                } catch (NumberFormatException decimal) {
                    BigDecimal value = new BigDecimal(number);
                    if (Double.isInfinite(value.doubleValue()) || Math.abs((long)value.scale()) > 1024) throw invalid();
                    return value;
                }
            }
            default: throw invalid();
        }
    }

    static String id(Object value) throws Fault {
        if (!(value instanceof String)) throw invalid();
        String id = (String) value;
        if (id.length() > 512 || id.trim().isEmpty() || id.indexOf('\0') >= 0) throw invalid();
        return id;
    }

    static String marker(Object value) throws Fault {
        if (!(value instanceof String)) throw invalid();
        String marker=(String)value;
        if (marker.length()>65536) throw limit();
        return marker;
    }

    static boolean number(Object v, double max) {
        if (!(v instanceof Number)) return false;
        double n = ((Number) v).doubleValue();
        return !Double.isNaN(n) && !Double.isInfinite(n) && n >= 0 && n <= max;
    }

    static boolean choice(Object v, String... options) {
        for (String item : options) if (item.equals(v)) return true;
        return false;
    }

    private static void optionalNumber(JSONObject o, String key, double max) throws Fault {
        if (!o.isNull(key) && !number(o.opt(key), max)) throw invalid();
    }

    private static void optionalString(JSONObject o, String key) throws Fault {
        if (!o.isNull(key) && !(o.opt(key) instanceof String)) throw invalid();
    }

    private static void optionalChoice(JSONObject o, String key, String... values) throws Fault {
        if (!o.isNull(key) && !choice(o.opt(key), values)) throw invalid();
    }

    static void validate(JSONObject row) throws JSONException, Fault {
        id(row.opt("id"));
        if (!choice(row.opt("device"), "PLAY", "POP")) throw invalid();
        for (String k : new String[]{"started", "seconds", "shots"}) {
            if (!row.has(k)) row.put(k, JSONObject.NULL);
        }
        optionalString(row, "started");
        optionalNumber(row, "seconds", Double.MAX_VALUE);
        optionalNumber(row, "shots", Double.MAX_VALUE);
        optionalNumber(row, "archivedPiq", Double.MAX_VALUE);
        optionalString(row, "notes");
        optionalString(row, "raw");
        optionalChoice(row, "mode", "training", "match");
        if (!row.isNull("favorite") && !(row.opt("favorite") instanceof Boolean)) throw invalid();
        JSONArray strokes = row.optJSONArray("strokes");
        if (strokes == null) throw invalid();
        if (strokes.length() > MAX_STROKES) throw limit();
        for (int i = 0; i < strokes.length(); i++) {
            JSONObject stroke = strokes.optJSONObject(i);
            if (stroke == null) throw invalid();
            optionalString(stroke, "kind");
            optionalString(stroke, "zone");
            optionalString(stroke, "spin");
            optionalNumber(stroke, "powerPct", 100);
            optionalNumber(stroke, "spinPct", 100);
            optionalNumber(stroke, "speedKmh", Double.MAX_VALUE);
            optionalNumber(stroke, "at", Double.MAX_VALUE);
        }
        if (!row.isNull("sets")) {
            JSONArray sets = row.optJSONArray("sets");
            if (sets == null) throw invalid();
            for (int i = 0; i < sets.length(); i++) {
                JSONObject set = sets.optJSONObject(i);
                if (set == null || !number(set.opt("us"), Double.MAX_VALUE) || !number(set.opt("them"), Double.MAX_VALUE)) throw invalid();
                optionalString(set, "partner");
                optionalString(set, "opponent");
                optionalString(set, "opponent2");
            }
        }
    }

    static void transferEnvelope(String data) throws IOException, JSONException {
        if (data == null || data.length() > REQUEST_CHARS) throw limit();
        boolean format = false, version = false, sessions = false;
        java.util.Set<String> keys = new java.util.HashSet<>();
        int[] budget = {1500000};
        try (JsonReader r = new JsonReader(new StringReader(data))) {
            r.setLenient(false);
            r.beginObject();
            while (r.hasNext()) {
                String key = r.nextName();
                if (!keys.add(key) || keys.size() > 4096) throw invalid();
                if ("format".equals(key)) { format = r.peek() == JsonToken.STRING && "tennis-trace-journal".equals(r.nextString()); if (!format) throw invalid(); }
                else if ("version".equals(key)) { version = r.peek() == JsonToken.NUMBER && r.nextDouble() == 1; if (!version) throw invalid(); }
                else if ("sessions".equals(key)) {
                    sessions = true;
                    r.beginArray();
                    int count = 0;
                    while (r.hasNext()) {
                        if (++count > MAX_SESSIONS) throw limit();
                        Object entry = read(r,1,budget);
                        if (!(entry instanceof JSONObject)) throw invalid();
                        validate((JSONObject)entry);
                    }
                    r.endArray();
                } else read(r,1,budget);
            }
            r.endObject();
            if (r.peek() != JsonToken.END_DOCUMENT || !format || !version || !sessions) throw invalid();
        }
    }
}
