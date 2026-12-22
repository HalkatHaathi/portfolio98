import { useRef, useState } from "react";

// The close-up of the Game Boy from the chair (public/room/gameboy.webp, rendered by blender/gba_closeup.py), with the
// emulator showing through its glass and a clickable area over each of its buttons.
// The picture covers VIEW_W x VIEW_H metres of the model; positions below are the model's own.
const [VIEW_W, VIEW_H, CENTRE_Y] = [0.166, 0.092, 0.0028];
// a box of w x h metres centred on (x, y)
const at = (x, y, w, h) => ({ position: "absolute", left: `${((x - w / 2 + VIEW_W / 2) / VIEW_W) * 100}%`, top: `${((CENTRE_Y + VIEW_H / 2 - y - h / 2) / VIEW_H) * 100}%`, width: `${(w / VIEW_W) * 100}%`, height: `${(h / VIEW_H) * 100}%` });
const BUTTONS = [
  ["L", -0.06, 0.0414, 0.027, 0.0105, "20%"], ["R", 0.06, 0.0414, 0.027, 0.0105, "20%"],
  ["up", -0.06, 0.0202, 0.0083, 0.0083, "20%"], ["down", -0.06, 0.0038, 0.0083, 0.0083, "20%"],
  ["left", -0.0682, 0.012, 0.0083, 0.0083, "20%"], ["right", -0.0518, 0.012, 0.0083, 0.0083, "20%"],
  ["start", -0.05, -0.0105, 0.0068, 0.0068, "50%"], ["select", -0.054, -0.0188, 0.0068, 0.0068, "50%"],
  ["B", 0.05, -0.0088, 0.0128, 0.0128, "50%"], ["A", 0.0633, -0.0012, 0.0128, 0.0128, "50%"],
];
// libretro's button numbers
const KEY = { B: 0, select: 2, start: 3, up: 4, down: 5, left: 6, right: 7, A: 8, L: 10, R: 11 };

export default function GameBoy() {
  const frame = useRef(null);
  const [note, setNote] = useState("");
  const emu = () => frame.current?.contentWindow?.gameboy;

  // held for as long as the finger, mouse button, Space or Enter is
  const hold = (name) => {
    const set = (e, down) => {
      // the button is part of the picture, so a press shows as a shade over it
      e.currentTarget.style.background = down ? "rgba(0,0,0,0.3)" : "transparent";
      emu()?.press(KEY[name], down);
    };
    return {
      type: "button",
      "aria-label": name,
      onPointerDown: (e) => { e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); set(e, true); }, // keeps keyboard focus in the game
      onPointerUp: (e) => set(e, false),
      onPointerCancel: (e) => set(e, false),
      onKeyDown: (e) => (e.key === " " || e.key === "Enter") && !e.repeat && set(e, true),
      onKeyUp: (e) => (e.key === " " || e.key === "Enter") && set(e, false),
      onBlur: (e) => set(e, false),
      onContextMenu: (e) => e.preventDefault(),
    };
  };
  const state = async (n, saving) => setNote((await emu()?.state(n, saving)) || "start a game first");
  const chip = "text-amber-100/80 text-xs border border-amber-100/30 px-2 py-1 hover:bg-amber-100/10";

  return (
    <div className="flex flex-col items-center gap-3 select-none">
      <div className="relative touch-none" style={{ width: "min(96vw, 1300px, 146vh)", aspectRatio: `${VIEW_W} / ${VIEW_H}` }}>
        <img src="/room/gameboy.webp" alt="" draggable={false} className="h-full w-full" />
        <iframe ref={frame} title="Game Boy screen" src="/emu/index.html" allow="fullscreen; gamepad" style={{ ...at(0, 0.0035, 0.066, 0.0486), border: 0, borderRadius: "5.3% 5.3% 6.8% 6.8% / 7.2% 7.2% 9.3% 9.3%", background: "#0b0d0a" }} />
        {BUTTONS.map(([name, x, y, w, h, radius]) => (
          <button key={name} {...hold(name)} className="cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-200" style={{ ...at(x, y, w, h), borderRadius: radius, border: 0, padding: 0, background: "transparent" }} />
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-1">
        <button className={chip} onClick={() => { emu()?.games(); setNote(""); }}>games</button>
        {[1, 2, 3].map((n) => (
          <span key={n} className="flex gap-px">
            <button className={chip} onClick={() => state(n, true)}>save {n}</button>
            <button className={chip} onClick={() => state(n, false)}>load {n}</button>
          </span>
        ))}
        <span role="status" className="text-amber-100/70 text-xs">{note}</span>
      </div>
    </div>
  );
}
