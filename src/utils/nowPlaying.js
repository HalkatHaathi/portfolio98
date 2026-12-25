// What the owner is playing, as sent by the browser extension: { id, t (seconds), playing, at (ms) }
export const STALE_MS = 30000; // the extension reports at least every 10s

export const live = (s, now) => (s && now - s.at < STALE_MS ? s : null);
// where the owner's player should be by now
export const position = (s, now) => s.t + (s.playing ? Math.max(0, now - s.at) / 1000 : 0);
