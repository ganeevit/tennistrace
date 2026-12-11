package app.racketjournal.local;

import java.text.Normalizer;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.regex.Pattern;

/** A single picker's observations. Only paired devices or devices seen in this search are offered. */
final class SensorPickerDevices {
    private static final Pattern MARKS = Pattern.compile("\\p{M}+");
    private static final Pattern SEPARATORS = Pattern.compile("[^a-z0-9]+");
    private static final Pattern ADDRESS = Pattern.compile("(?i)(?<![a-f0-9])(?:(?:[a-f0-9]{2}[:-]){5}[a-f0-9]{2}|[a-f0-9]{12})(?![a-f0-9])");
    // Bare family names are common. A qualified brand or model is much more specific than a word like 'play'.
    private static final String SERIAL = "(?=[a-f0-9]*[0-9])[a-f0-9]{3,12}";
    private static final Pattern PLAY_NAME = Pattern.compile("(?:^| )babolat ?play(?: |$|[0-9])|(?:^| )(?:pure ?drive|pure ?aero|aero ?pro ?drive)(?: |$)|^(?:play (?:racket|racquet)|(?:racket|racquet) play)(?: |$)|^play(?: ?" + SERIAL + ")?$");
    private static final Pattern POP_NAME = Pattern.compile("(?:^| )babolat ?pop(?: |$|[0-9])|^(?:pop (?:wristband|band)|(?:wristband|band) pop)(?: |$)|^pop(?: ?" + SERIAL + ")?$");

    static final class Device {
        final String address;
        String advertised = "", cached = "";
        boolean paired, seen, previous, popService;
        Device(String address) { this.address = address; }
        String name() { return advertised.isEmpty() ? cached : advertised; }
        boolean lastNearby() { return previous && seen; }
    }

    static final class Groups {
        final List<Device> featured = new ArrayList<>(), other = new ArrayList<>();
        final Map<String,String> suffixes = new HashMap<>();
    }

    private final boolean wristband;
    private final Map<String,Device> entries = new LinkedHashMap<>();

    SensorPickerDevices(boolean wristband) { this.wristband = wristband; }

    Set<String> beginSearch() {
        // Keep the preceding search's names for anonymous follow-ups, then retire absent addresses.
        entries.values().removeIf(device -> !device.seen && !device.paired);
        for (Device device : entries.values()) {
            device.seen = false;
            device.paired = false;
        }
        return entries.keySet();
    }

    boolean offer(String address, String advertised, String cached, boolean paired, boolean seen, boolean previous, boolean popService) {
        if (address == null || address.isEmpty()) return false;
        Device device = entries.get(address);
        if (device == null) {
            device = new Device(address);
            entries.put(address, device);
        }
        String fresh = clean(advertised), known = clean(cached);
        boolean changed = device.paired != paired || (seen && !device.seen) || (previous && !device.previous) || (popService && !device.popService)
                || (!fresh.isEmpty() && !device.advertised.equals(fresh)) || (!known.isEmpty() && !device.cached.equals(known));
        if (!fresh.isEmpty()) device.advertised = fresh;
        if (!known.isEmpty()) device.cached = known;
        device.paired = paired;
        device.seen |= seen;
        device.previous |= previous;
        device.popService |= popService;
        return changed;
    }

    String nameOf(String address) {
        Device device = entries.get(address);
        return device == null ? "" : device.name();
    }

    boolean available(String address) {
        Device device = entries.get(address);
        return device != null && (device.paired || device.seen);
    }

    Groups groups() {
        Groups groups = new Groups();
        Map<String,List<Device>> names = new HashMap<>();
        for (Device device : entries.values()) {
            if (!device.paired && !device.seen) continue;
            String name = device.name().toLowerCase(Locale.ROOT);
            names.computeIfAbsent(name, unused -> new ArrayList<>()).add(device);
            boolean family = wristband && device.popService || matches(device.advertised) || matches(device.cached);
            (device.lastNearby() || family ? groups.featured : groups.other).add(device);
        }
        java.util.Comparator<Device> byPresenceAndName = (a,b) -> {
            int nearby = Boolean.compare(b.seen, a.seen);
            if (nearby != 0) return nearby;
            int empty = Boolean.compare(a.name().isEmpty(), b.name().isEmpty());
            if (empty != 0) return empty;
            int label = a.name().compareToIgnoreCase(b.name());
            return label != 0 ? label : a.address.compareTo(b.address);
        };
        Collections.sort(groups.featured, (a,b) -> {
            int previous = Boolean.compare(b.lastNearby(), a.lastNearby());
            return previous != 0 ? previous : byPresenceAndName.compare(a,b);
        });
        Collections.sort(groups.other, byPresenceAndName);
        for (List<Device> devices : names.values()) {
            if (devices.size() > 1) addSuffixes(groups.suffixes, devices);
        }
        return groups;
    }

    private boolean matches(String name) {
        if (name.isEmpty()) return false;
        String decomposed = Normalizer.normalize(name, Normalizer.Form.NFKD).toLowerCase(Locale.ROOT);
        String words = SEPARATORS.matcher(MARKS.matcher(decomposed).replaceAll("")).replaceAll(" ").trim();
        return (wristband ? POP_NAME : PLAY_NAME).matcher(words).find();
    }

    private static void addSuffixes(Map<String,String> labels, List<Device> peers) {
        Map<String,Integer> counts = new HashMap<>(), ordinals = new HashMap<>();
        for (Device peer : peers) {
            String key = peer.address;
            if (key.length() != 17) continue;
            counts.merge(key.substring(12), 1, Integer::sum);
            counts.merge(key.substring(9), 1, Integer::sum);
        }
        for (Device peer : peers) {
            String key = peer.address;
            if (key.length() != 17) continue;
            String tail = key.substring(12);
            if (counts.get(tail) > 1) tail = key.substring(9);
            if (counts.get(tail) > 1) tail += " · #" + ordinals.merge(tail, 1, Integer::sum);
            labels.put(key, tail);
        }
    }

    private static String clean(String value) {
        if (value == null || value.isEmpty()) return "";
        StringBuilder plain = new StringBuilder();
        for (int i = 0; i < value.length() && plain.length() < 80;) {
            int cp = value.codePointAt(i);
            i += Character.charCount(cp);
            if (!Character.isISOControl(cp) && Character.getType(cp) != Character.FORMAT) plain.appendCodePoint(cp);
        }
        return ADDRESS.matcher(plain).replaceAll("").trim();
    }
}
