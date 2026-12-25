const PAUSED_MS = 5 * 60 * 1000; // paused this long counts as not watching
const BEAT_MS = 10000;
const stop = { id: null };

// Decides which tab the hologram follows and whether there is news to post.
// s: { tab, last (what was posted), sent (when), pausedSince }. Returns [new s, message to post or null]
export function pick(s, msg, tab, now) {
  const mine = s.tab === tab;
  // another tab only takes over by playing, and not while the followed one still is
  if (!mine && (!msg.playing || (s.last?.playing && now - s.sent < BEAT_MS * 2))) return [s, null];
  if (!msg.id) return [{}, s.last ? stop : null];
  const pausedSince = msg.playing ? null : (mine && s.pausedSince) || now;
  if (pausedSince && now - pausedSince >= PAUSED_MS) return [{ tab, pausedSince }, s.last ? stop : null];
  const last = mine ? s.last : null;
  const expected = last && last.t + (last.playing ? (now - s.sent) / 1000 : 0);
  const news = !last || last.id !== msg.id || last.playing !== msg.playing || Math.abs(msg.t - expected) > 2 || now - s.sent >= BEAT_MS;
  const post = { id: msg.id, t: msg.t, playing: msg.playing };
  return news ? [{ tab, pausedSince, last: post, sent: now }, post] : [{ ...s, tab, pausedSince }, null];
}
