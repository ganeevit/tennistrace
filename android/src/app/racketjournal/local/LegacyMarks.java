package app.racketjournal.local;

import org.json.JSONArray;
import org.json.JSONObject;
import java.time.DateTimeException;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.time.format.ResolverStyle;
import java.util.Locale;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** Historical deletion identifiers. A nonempty event FNV digest is never a full file hash. */
final class LegacyMarks {
    private static final DateTimeFormatter CALENDAR=DateTimeFormatter.ofPattern("uuuu-MM-dd'T'HH:mm:ss",Locale.ROOT).withResolverStyle(ResolverStyle.STRICT);
    private static final Pattern EMPTY=Pattern.compile("play:([0-9a-f]{100})/([0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}):(0|[1-9][0-9]{0,2}):(0|[1-9][0-9]{0,4}):0:cbf29ce484222325");
    private static final Pattern COMPLETE=Pattern.compile("play:550200[0-9a-f]{94}/([0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}):(0|[1-9][0-9]{0,2}):(0|[1-9][0-9]{0,4}):(0|[1-9][0-9]{0,4}):(0|[1-9a-f][0-9a-f]{0,15})");
    private LegacyMarks() {}

    private static int u16(byte[] b,int at) { return (b[at]&255) | ((b[at+1]&255)<<8); }
    static int crc(byte[] data,int length) {
        int value=0x1d0f;
        for (int i=0;i<length;i++) {
            value^=(data[i]&255)<<8;
            for (int bit=0;bit<8;bit++) value=((value<<1)^((value&0x8000)==0 ? 0 : 0x1021))&0xffff;
        }
        return value;
    }

    static String play(byte[] b) { return play(b, false); }

    static boolean intact(byte[] b,boolean verifiedMember) {
        int end=b.length-2;
        return b.length>=63 && b[0]==0x55 && b[1]==2 && b[2]==0 && end==61+13*u16(b,59)
                && (verifiedMember || crc(b,end)==u16(b,end));
    }

    static boolean completeMarker(String marker) {
        Matcher m=COMPLETE.matcher(marker);
        if (!m.matches()) return false;
        try {
            int year=LocalDateTime.parse(m.group(1),CALENDAR).getYear();
            return year>=2000 && year<=2255 && Integer.parseInt(m.group(2))<=255 && Integer.parseInt(m.group(3))<=65535
                    && Integer.parseInt(m.group(4))<=65535 && (!m.group(4).equals("0") || m.group(5).equals("cbf29ce484222325"));
        } catch (DateTimeException invalid) { return false; }
    }

    static String play(byte[] b, boolean verifiedMember) {
        if (!intact(b,verifiedMember)) return null;
        int count=u16(b,59), end=b.length-2;
        LocalDateTime time;
        try { time=LocalDateTime.of(2000+(b[56]&255),b[55]&255,b[54]&255,b[51]&255,b[52]&255,b[53]&255); }
        catch (DateTimeException invalid) { return null; }
        long events=0xcbf29ce484222325L;
        for (int i=61;i<end;i++) { events^=b[i]&255; events*=0x100000001b3L; }
        StringBuilder key=new StringBuilder("play:");
        for (int i=0;i<50;i++) key.append(Character.forDigit((b[i]&255)>>>4,16)).append(Character.forDigit(b[i]&15,16));
        return key.append('/').append(time.format(CALENDAR)).append(':').append(b[50]&255).append(':').append(u16(b,57))
                .append(':').append(count).append(':').append(Long.toHexString(events)).toString();
    }

    static String reconstructedId(String marker) throws Exception {
        Matcher m=EMPTY.matcher(marker);
        if (!m.matches()) return null;
        LocalDateTime d;
        try { d=LocalDateTime.parse(m.group(2),CALENDAR); } catch (DateTimeException invalid) { return null; }
        int sequence=Integer.parseInt(m.group(3)),seconds=Integer.parseInt(m.group(4));
        if (sequence>255 || seconds>65535 || d.getYear()<2000 || d.getYear()>2255) return null;
        byte[] file=new byte[63]; String prefix=m.group(1);
        for (int i=0;i<50;i++) file[i]=(byte)Integer.parseInt(prefix.substring(i*2,i*2+2),16);
        file[50]=(byte)sequence; file[51]=(byte)d.getHour(); file[52]=(byte)d.getMinute(); file[53]=(byte)d.getSecond();
        file[54]=(byte)d.getDayOfMonth(); file[55]=(byte)d.getMonthValue(); file[56]=(byte)(d.getYear()-2000);
        file[57]=(byte)seconds; file[58]=(byte)(seconds>>>8);
        int check=crc(file,61); file[61]=(byte)check; file[62]=(byte)(check>>>8);
        return marker.equals(play(file)) ? "play-"+LegacyJournal.hash(file) : null;
    }

    static String pop(JSONObject row) {
        if (!"POP".equals(row.opt("device"))) return null;
        String explicit=slot(row.opt("slot"));
        if (explicit!=null) return explicit;
        JSONArray records=row.optJSONArray("legacyRecords");
        if (records!=null) for (int i=0;i<records.length();i++) {
            JSONObject record=records.optJSONObject(i);
            JSONObject session=record==null ? null : record.optJSONObject("session");
            String saved=session==null ? null : slot(session.opt("slot"));
            if (saved!=null) return saved;
        }
        JSONObject pop=row.optJSONObject("pop");
        if (row.optJSONObject("popWire")==null && pop!=null && !pop.isNull("local_id")) {
            String archive="pop/"+pop.optString("local_id", "");
            if (archive.equals(row.opt("legacyIdentity"))) return slot(archive);
        }
        return null;
    }
    static String slot(Object value) {
        if (!(value instanceof String)) return null;
        String text=(String)value;
        return !text.trim().isEmpty() && text.length()<=512 && text.indexOf('\0')<0 ? text : null;
    }
}
