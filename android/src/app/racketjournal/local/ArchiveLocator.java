package app.racketjournal.local;

import android.database.Cursor;
import android.database.sqlite.SQLiteDatabase;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.TreeMap;

/** Stable source-row addresses for chunked blob reads in both ordinary and WITHOUT ROWID SQLite tables. */
final class ArchiveLocator {
    private final List<String> columns;
    final String projection,order;

    private ArchiveLocator(List<String> names) {
        columns=names;
        order=String.join(",",columns);
        projection=","+order;
    }
    private static String quote(String name) { return "\""+name.replace("\"","\"\"")+"\""; }
    static ArchiveLocator forTable(SQLiteDatabase db,String table) throws Exception {
        TreeMap<Integer,String> primary=new TreeMap<>();
        Set<String> names=new HashSet<>();
        boolean nonnull=true, integerKey=false;
        try (Cursor c=db.rawQuery("PRAGMA table_info("+quote(table)+")",null)) {
            while (c.moveToNext()) {
                String name=c.getString(1); names.add(name.toLowerCase(Locale.ROOT));
                int index=c.getInt(5);
                if (index>0) {
                    if (index>32 || name.length()>128) throw JournalData.schema();
                    primary.put(index,quote(name));
                    if (c.getInt(3)==0) nonnull=false;
                    if ("INTEGER".equalsIgnoreCase(c.getString(2))) integerKey=true;
                }
            }
        }
        if (!primary.isEmpty() && (nonnull || (primary.size()==1 && integerKey))) return new ArchiveLocator(new ArrayList<>(primary.values()));
        for (String id:new String[]{"_rowid_","rowid","oid"}) if (!names.contains(id)) {
            return new ArchiveLocator(java.util.Collections.singletonList(quote(id)));
        }
        throw JournalData.schema();
    }
    Ref at(Cursor row,int start) throws Exception {
        List<String> tests=new ArrayList<>(), args=new ArrayList<>();
        for (int i=0;i<columns.size();i++) {
            int k=start+i; String name=columns.get(i);
            switch (row.getType(k)) {
                case Cursor.FIELD_TYPE_INTEGER: tests.add(name+"=CAST(? AS INTEGER)"); args.add(String.valueOf(row.getLong(k))); break;
                case Cursor.FIELD_TYPE_FLOAT: tests.add(name+"=CAST(? AS REAL)"); args.add(String.valueOf(row.getDouble(k))); break;
                case Cursor.FIELD_TYPE_STRING:
                    String text=row.getString(k); if (text.length()>2048) throw JournalData.limit();
                    tests.add(name+"=?"); args.add(text); break;
                case Cursor.FIELD_TYPE_BLOB:
                    byte[] blob=row.getBlob(k); if (blob.length>2048) throw JournalData.limit();
                    StringBuilder hex=new StringBuilder();
                    for (byte b:blob) hex.append(Character.forDigit((b&255)>>>4,16)).append(Character.forDigit(b&15,16));
                    tests.add("hex("+name+")=?");args.add(hex.toString().toUpperCase(Locale.ROOT));break;
                default: throw JournalData.schema();
            }
        }
        return new Ref(String.join(" AND ",tests),args);
    }
    static final class Ref {
        final String where;
        final List<String> keys;
        Ref(String where,List<String> keys) { this.where=where;this.keys=keys; }
        String[] params(int offset,int size) {
            String[] args=new String[2+keys.size()]; args[0]=String.valueOf(offset);args[1]=String.valueOf(size);
            for(int i=0;i<keys.size();i++) args[i+2]=keys.get(i);
            return args;
        }
    }
}
