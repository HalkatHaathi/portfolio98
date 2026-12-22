// A 3x3 cube as 26 cubies. p is the cubie's place (-1..1 on each axis, y up), each sticker has a facing n and a colour.
const COLOURS = [["#c41e3a", "#ff7a00"], ["#f4f4f0", "#ffd500"], ["#009e60", "#0051ba"]]; // [+, -] for x, y, z

export function solvedCube() {
  const cubies = [];
  for (const x of [-1, 0, 1]) for (const y of [-1, 0, 1]) for (const z of [-1, 0, 1]) {
    const p = [x, y, z];
    if (!x && !y && !z) continue;
    const stickers = p.flatMap((v, axis) => (v ? [{ n: [0, 1, 2].map((i) => (i === axis ? v : 0)), c: COLOURS[axis][v > 0 ? 0 : 1] }] : []));
    cubies.push({ id: cubies.length, p, stickers });
  }
  return cubies;
}

// right-handed quarter turn of a vector about an axis
function spin(v, axis, dir) {
  const a = (axis + 1) % 3;
  const b = (axis + 2) % 3;
  const out = [...v];
  out[a] = -dir * v[b] || 0;
  out[b] = dir * v[a] || 0;
  return out;
}

export const turn = (cubies, { axis, layer, dir }) =>
  cubies.map((c) => (c.p[axis] !== layer ? c : { ...c, p: spin(c.p, axis, dir), stickers: c.stickers.map((s) => ({ ...s, n: spin(s.n, axis, dir) })) }));

export const isSolved = (cubies) => {
  const seen = {};
  return cubies.every((c) => c.stickers.every((s) => (seen[s.n] ??= s.c) === s.c));
};

// face letters as on a real cube: clockwise looking at that face; a prime (') turns it back
const FACES = { R: [0, 1], L: [0, -1], U: [1, 1], D: [1, -1], F: [2, 1], B: [2, -1] };
export const faceTurn = (letter, prime = false) => {
  const [axis, layer] = FACES[letter];
  return { axis, layer, dir: (prime ? 1 : -1) * layer };
};

export function scramble(cubies, moves = 22) {
  let out = cubies;
  let last = "";
  for (let i = 0; i < moves; i += 1) {
    let f = last;
    while (f === last) f = "RLUDFB"[Math.floor(Math.random() * 6)];
    last = f;
    out = turn(out, faceTurn(f, Math.random() < 0.5));
  }
  return isSolved(out) ? scramble(cubies, moves) : out;
}

// dragging a sticker (facing n, on the cubie at p) across the screen turns the layer that moves it that way.
// toScreen gives the screen direction [right, down] of a cube direction, however the cube is being held.
export function dragTurn(p, n, [dx, dy], toScreen) {
  let best = null;
  for (let i = 0; i < 3; i += 1) {
    if (n[i]) continue;
    const t = [0, 1, 2].map((j) => (j === i ? 1 : 0));
    const [sx, sy] = toScreen(t);
    const along = (dx * sx + dy * sy) / (Math.hypot(sx, sy) || 1);
    if (!best || Math.abs(along) > Math.abs(best.along)) best = { t, along };
  }
  const t = best.t.map((v) => v * Math.sign(best.along || 1));
  const w = [n[1] * t[2] - n[2] * t[1], n[2] * t[0] - n[0] * t[2], n[0] * t[1] - n[1] * t[0]]; // n x t
  const axis = w.findIndex(Boolean);
  return { axis, layer: p[axis], dir: w[axis] };
}
