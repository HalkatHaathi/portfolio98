import assert from "node:assert/strict";
import { live, position } from "./nowPlaying.js";
import { clean } from "../../lib/nowPlaying.js";
import { pick } from "../../extension/pick.js";

const s = { id: "aqz-KE-bpKQ", t: 10, playing: true, at: 1000 };
assert.equal(position(s, 6000), 15);
assert.equal(position({ ...s, playing: false }, 6000), 10);
assert.equal(live(s, 2000), s);
assert.equal(live(s, 40000), null);
assert.equal(live(null, 0), null);

assert.deepEqual(clean({ ...s, title: "x" }, 1000), s); // extra fields are dropped
assert.equal(clean({ id: null }, 0), null);
assert.equal(clean({ ...s, id: '"><script>' }, 0), undefined);
assert.equal(clean({ ...s, t: -1 }, 0), undefined);
assert.equal(clean(null, 0), undefined);

const msg = (over) => ({ id: s.id, t: 0, playing: true, ...over });
let [st, out] = pick({}, msg({ playing: false }), 1, 0);
assert.equal(out, null); // a tab opened paused is not shared
[st, out] = pick(st, msg(), 1, 0);
assert.equal(out.id, s.id);
[st, out] = pick(st, msg({ t: 1 }), 1, 1000);
assert.equal(out, null); // no news
assert.equal(pick(st, msg({ id: "bbbbbbbbbbb" }), 2, 2000)[1], null); // the playing tab keeps it
assert.equal(pick(st, msg({ t: 60 }), 1, 2000)[1].t, 60); // a seek is news
assert.ok(pick(st, msg({ t: 10 }), 1, 10000)[1]); // heartbeat
[st, out] = pick(st, msg({ t: 2, playing: false }), 1, 2000);
assert.equal(out.playing, false);
assert.equal(pick(st, msg({ id: "bbbbbbbbbbb" }), 2, 3000)[1].id, "bbbbbbbbbbb"); // once paused, another may take over
[st, out] = pick(st, msg({ t: 2, playing: false }), 1, 2000 + 300000);
assert.deepEqual(out, { id: null }); // paused too long
assert.equal(pick(st, msg({ t: 2, playing: false }), 1, 2000 + 301000)[1], null); // said once
assert.deepEqual(pick({ tab: 1, last: s, sent: 0 }, { id: null }, 1, 1)[1], { id: null }); // left the video
console.log("now playing ok");
