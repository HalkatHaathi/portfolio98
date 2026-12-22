import { useEffect, useRef, useState } from "react";
import { solvedCube, turn, isSolved, faceTurn, scramble, dragTurn } from "../utils/cube";

const S = 76; // one cubie, px
const TURN_MS = 170;
const FACES = [
  [[0, 0, 1], ""], [[0, 0, -1], "rotateY(180deg)"], [[1, 0, 0], "rotateY(90deg)"],
  [[-1, 0, 0], "rotateY(-90deg)"], [[0, 1, 0], "rotateX(90deg)"], [[0, -1, 0], "rotateX(-90deg)"],
];
const CSS_AXIS = ["-1,0,0", "0,1,0", "0,0,-1"]; // cube axes (y up) as CSS rotation axes (y down)
const button = "text-amber-100/80 text-sm border border-amber-100/30 px-3 py-1 hover:bg-amber-100/10";

// how the cube is held: turns are always about the screen's own axes, so a drag does the same thing from any side
const rotated = (m, x, y, z) => new DOMMatrix().rotateAxisAngle(1, 0, 0, x).rotateAxisAngle(0, 1, 0, y).rotateAxisAngle(0, 0, 1, z).multiply(m);
const startView = () => rotated(new DOMMatrix().rotateAxisAngle(0, 1, 0, -35), -28, 0, 0);
const ROTATIONS = [["◀", "Rotate cube left", [0, -90, 0]], ["▶", "Rotate cube right", [0, 90, 0]], ["▲", "Tip cube up", [90, 0, 0]], ["▼", "Tip cube down", [-90, 0, 0]], ["↺", "Roll cube anticlockwise", [0, 0, -90]], ["↻", "Roll cube clockwise", [0, 0, 90]]];

// the cube stays as you left it until the page is reloaded
let kept = null;

export default function RubiksCube({ onTurn }) {
  const [cubies, setCubies] = useState(() => kept ?? scramble(solvedCube()));
  const [view, setView] = useState(startView);
  const [anim, setAnim] = useState(null); // the layer in motion
  const [moves, setMoves] = useState(0);
  const drag = useRef(null);
  const busy = useRef(false);
  const timer = useRef(0);
  useEffect(() => { kept = cubies; }, [cubies]);
  useEffect(() => () => clearTimeout(timer.current), []);

  const play = (move) => {
    if (busy.current) return;
    busy.current = true;
    onTurn?.();
    setAnim({ ...move, go: false });
    requestAnimationFrame(() => requestAnimationFrame(() => setAnim({ ...move, go: true })));
    timer.current = setTimeout(() => {
      setCubies((c) => turn(c, move));
      setAnim(null);
      setMoves((n) => n + 1);
      busy.current = false;
    }, TURN_MS + 40);
  };

  useEffect(() => {
    const key = (e) => {
      const f = e.key.toUpperCase();
      if ("RLUDFB".includes(f) && f.length === 1 && !e.metaKey && !e.ctrlKey) play(faceTurn(f, e.shiftKey));
      const step = { ArrowLeft: [0, -15, 0], ArrowRight: [0, 15, 0], ArrowUp: [15, 0, 0], ArrowDown: [-15, 0, 0], ",": [0, 0, -15], ".": [0, 0, 15] }[e.key];
      if (step) {
        e.preventDefault();
        setView((v) => rotated(v, ...step));
      }
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  });

  // a new cube must not receive the turn still in flight
  const fresh = (next) => {
    clearTimeout(timer.current);
    busy.current = false;
    setAnim(null);
    setCubies(next);
    setMoves(0);
  };

  const down = (e) => {
    if (e.target.closest("button")) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    // browsers can miss the sticker on the seam between two 3D faces, so look a few pixels around too
    const s = [[0, 0], [4, 4], [-4, -4], [4, -4], [-4, 4]]
      .map(([i, j]) => document.elementFromPoint(e.clientX + i, e.clientY + j)?.dataset)
      .find((d) => d?.p);
    // right button or Shift rotates the cube even when the drag starts on it
    drag.current = { x: e.clientX, y: e.clientY, sticker: s && e.button === 0 && !e.shiftKey ? { p: JSON.parse(s.p), n: JSON.parse(s.n) } : null };
  };
  const move = (e) => {
    const d = drag.current;
    if (!d) return;
    const [dx, dy] = [e.clientX - d.x, e.clientY - d.y];
    if (d.sticker) {
      // a swipe across the stickers turns that layer, as your fingers would
      if (Math.hypot(dx, dy) < 18) return;
      const toScreen = ([x, y, z]) => {
        const q = view.transformPoint({ x, y: -y, z, w: 0 });
        return [q.x, q.y];
      };
      play(dragTurn(d.sticker.p, d.sticker.n, [dx, dy], toScreen));
      drag.current = null;
    } else {
      // dragging around the cube turns it in your hands
      setView((v) => rotated(v, -dy * 0.5, dx * 0.5, 0));
      [d.x, d.y] = [e.clientX, e.clientY];
    }
  };

  const solved = !anim && isSolved(cubies);
  return (
    <div
      className="flex h-full w-full flex-col items-center justify-center gap-3 select-none touch-none cursor-grab"
      onPointerDown={down}
      onContextMenu={(e) => e.preventDefault()}
      onPointerMove={move}
      onPointerUp={() => { drag.current = null; }}
      onPointerCancel={() => { drag.current = null; }}
    >
      <div
        className="relative"
        style={{ width: S * 6, height: S * 5.4, perspective: 1100 }}
      >
        <div className="absolute left-1/2 top-1/2" style={{ transformStyle: "preserve-3d", transform: view.toString(), transition: "transform 150ms" }}>
          {cubies.map((c) => {
            const turning = anim && c.p[anim.axis] === anim.layer;
            const [x, y, z] = c.p;
            return (
              <div
                key={c.id}
                className="absolute"
                style={{
                  transformStyle: "preserve-3d",
                  transform: `rotate3d(${turning ? CSS_AXIS[anim.axis] : "0,0,1"},${turning && anim.go ? anim.dir * 90 : 0}deg) translate3d(${x * S}px, ${-y * S}px, ${z * S}px)`,
                  transition: turning && anim.go ? `transform ${TURN_MS}ms ease-in-out` : "none",
                }}
              >
                {FACES.map(([n, rot]) => {
                  const sticker = c.stickers.find((s) => String(s.n) === String(n));
                  // blank inner faces must not catch a swipe meant for the sticker in front
                  return (
                    <div
                      key={rot}
                      data-p={sticker ? JSON.stringify(c.p) : undefined}
                      data-n={sticker ? JSON.stringify(n) : undefined}
                      className="absolute"
                      style={{ width: S, height: S, left: -S / 2, top: -S / 2, transform: `${rot} translateZ(${S / 2}px)`, background: sticker?.c ?? "#111", border: "4px solid #111", borderRadius: 9, backfaceVisibility: "hidden", pointerEvents: sticker ? undefined : "none" }}
                    />
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
      <div role="status" className="font-vt text-amber-100/90" style={{ fontSize: 22 }}>
        {solved && moves ? `Solved in ${moves} moves!` : `${moves} moves`}
      </div>
      <p className="text-amber-100/60 text-xs text-center">Swipe a sticker to turn its layer. Drag the empty space (or right-drag the cube) to rotate the whole cube. Keys: R L U D F B (Shift reverses), arrows and , . rotate.</p>
      <div className="flex gap-1">
        {ROTATIONS.map(([icon, label, by]) => (
          <button key={label} aria-label={label} className={button} onClick={() => setView((v) => rotated(v, ...by))}>{icon}</button>
        ))}
      </div>
      <div className="flex gap-2">
        <button className={button} onClick={() => fresh(scramble(solvedCube()))}>scramble</button>
        <button className={button} onClick={() => { fresh(solvedCube()); setView(startView()); }}>reset</button>
      </div>
    </div>
  );
}
