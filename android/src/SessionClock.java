package studio.rafli.sela.android;

final class SessionClock {
    static int priority(String pkg, boolean playing) {
        return (playing ? 2 : 0) + ("com.spotify.music".equals(pkg) ? 1 : 0);
    }

    static long position(long base, long updated, long now, float speed, long duration) {
        if (base < 0) return -1;
        long elapsed = updated > 0 ? Math.max(0, now - updated) : 0;
        long ms = Math.max(0, base + Math.round((double)speed * elapsed));
        return duration > 0 ? Math.min(ms, duration) : ms;
    }
}
