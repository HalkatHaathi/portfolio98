import { useEffect, useRef, useState } from "react";

// A little projector on the notepad that floats a live YouTube player above itself. Positions are fractions of the frame.
// ?holo=<video id> tries another video
const asked = new URLSearchParams(window.location.search).get("holo");
export const VIDEO = /^[\w-]{11}$/.test(asked ?? "") ? asked : "aqz-KE-bpKQ"; // placeholder: Blender's Big Buck Bunny
const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
export const embed = (params) => `https://www.youtube-nocookie.com/embed/${VIDEO}?playsinline=1&rel=0&${params}`;

export const DISC = [0.5835, 0.562, 0.6235, 0.606]; // left, top, right, bottom: sits on the notepad
export const SCREEN = [0.562, 0.392, 0.647, 0.478];
// fades the picture out at all four sides
const FEATHER = "linear-gradient(to right, transparent, #000 9%, #000 91%, transparent), linear-gradient(transparent, #000 13%, #000 87%, transparent)";
const pct = (n) => `${n * 100}%`;
const box = ([x0, y0, x1, y1]) => ({ position: "absolute", left: pct(x0), top: pct(y0), width: pct(x1 - x0), height: pct(y1 - y0) });

// streaks of the beam: [where it reaches on the picture 0-100, width there, strength, seconds per jitter]. The gaps between them are on purpose
const STREAKS = [[1, 5, 0.5, 2.3], [8, 2, 0.8, 1.1], [13, 9, 0.3, 3.1], [27, 1, 0.9, 0.7], [31, 6, 0.45, 1.9], [44, 12, 0.25, 2.7], [59, 1.5, 0.85, 0.9], [66, 7, 0.4, 2.1], [79, 2, 0.7, 1.3], [84, 4, 0.3, 3.7], [94, 5, 0.55, 1.7]];
// dust caught in the light: [x, y, radius]
const MOTES = [[30, 22, 0.7], [62, 38, 0.5], [47, 57, 0.8], [71, 14, 0.4], [40, 74, 0.4], [55, 30, 0.35]];

function Beam() {
  return (
    <svg aria-hidden="true" className="holo-glow pointer-events-none" style={{ ...box([SCREEN[0], SCREEN[3] - 0.004, SCREEN[2], 0.579]), mixBlendMode: "screen", overflow: "visible" }} viewBox="0 0 100 100" preserveAspectRatio="none">
      <defs>
        <linearGradient id="holo-beam" x1="0" y1="1" x2="0" y2="0" gradientUnits="objectBoundingBox">
          <stop offset="0" stopColor="#d8ffdd" stopOpacity="0.95" />
          <stop offset="0.3" stopColor="#57ff84" stopOpacity="0.5" />
          <stop offset="1" stopColor="#3cff78" stopOpacity="0.08" />
        </linearGradient>
      </defs>
      <path d="M2 0H98L54 100H46Z" fill="url(#holo-beam)" opacity="0.22" />
      {STREAKS.map(([x, w, o, t]) => (
        <g key={x} opacity={o}>
          <path className="holo-streak" d={`M${x} 0h${w}L${46 + ((x + w) * 8) / 100} 100L${46 + (x * 8) / 100} 100Z`} fill="url(#holo-beam)" style={{ animationDuration: `${t}s`, animationDelay: `-${x / 40}s` }} />
        </g>
      ))}
      {[18, 46, 63].map((y) => <rect key={y} className="holo-band" x={50 - 4 - (48 - 4) * (1 - y / 100)} y={y} width={8 + 88 * (1 - y / 100)} height="1.2" fill="#b6ffbf" opacity="0.35" style={{ animationDelay: `-${y / 20}s` }} />)}
      {MOTES.map(([x, y, r]) => <ellipse key={x} className="holo-streak" cx={x} cy={y} rx={r} ry={r * 1.6} fill="#e4ffe7" style={{ animationDuration: `${1 + r * 2}s` }} />)}
    </svg>
  );
}

function Disc() {
  return (
    <svg aria-hidden="true" className="pointer-events-none" style={{ ...box(DISC), overflow: "visible" }} viewBox="0 0 100 62" preserveAspectRatio="none">
      <defs>
        {/* brushed metal, lit from the lamp on the left */}
        <linearGradient id="holo-side">
          <stop offset="0" stopColor="#4a453a" /><stop offset="0.18" stopColor="#8d8673" /><stop offset="0.34" stopColor="#57544a" /><stop offset="0.75" stopColor="#2c2c28" /><stop offset="0.93" stopColor="#55554a" /><stop offset="1" stopColor="#23231f" />
        </linearGradient>
        <linearGradient id="holo-top" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#b3ab95" /><stop offset="0.45" stopColor="#77766a" /><stop offset="1" stopColor="#45463f" />
        </linearGradient>
        <radialGradient id="holo-lens" cx="0.45" cy="0.4">
          <stop offset="0" stopColor="#f2fff3" /><stop offset="0.35" stopColor="#7dff9a" /><stop offset="1" stopColor="#0c3a1a" />
        </radialGradient>
      </defs>
      <ellipse cx="52" cy="50" rx="55" ry="13" fill="rgba(0,0,0,0.5)" style={{ filter: "blur(1.5px)" }} />
      {/* cable off the back */}
      <path d="M88 34C104 32 106 46 120 40" fill="none" stroke="#171614" strokeWidth="2.2" strokeLinecap="round" />
      {/* base ring, its grooves and vents */}
      <path d="M4 34v9c0 8 21 14 46 14s46-6 46-14v-9z" fill="url(#holo-side)" />
      <path d="M4 39c0 8 21 14 46 14s46-6 46-14" fill="none" stroke="#14140f" strokeWidth="0.8" />
      <path d="M4 40c0 8 21 14 46 14s46-6 46-14" fill="none" stroke="#a9a28d" strokeWidth="0.3" opacity="0.6" />
      {[34, 38, 42, 46, 50, 54, 58, 62].map((x) => <rect key={x} x={x} y="49.6" width="1.6" height="4.6" rx="0.5" fill="#11110d" />)}
      {[13, 24, 76, 87].map((x) => <g key={x}><circle cx={x} cy={x < 20 || x > 80 ? 43.5 : 47.5} r="2.1" fill="#171712" /><circle className="holo-streak" cx={x} cy={x < 20 || x > 80 ? 43.5 : 47.5} r="1.1" fill="#7dff9a" style={{ animationDuration: `${x / 30}s` }} /></g>)}
      <ellipse cx="50" cy="34" rx="46" ry="14.5" fill="url(#holo-top)" />
      <ellipse cx="50" cy="34" rx="46" ry="14.5" fill="none" stroke="#d6cdb2" strokeWidth="0.5" opacity="0.7" />
      <ellipse cx="50" cy="33.5" rx="39" ry="11.8" fill="none" stroke="#2a2a24" strokeWidth="1" />
      {/* panel seams and screws around the top plate */}
      {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((d) => {
        const c = Math.cos((d * Math.PI) / 180), n = Math.sin((d * Math.PI) / 180);
        return <g key={d}><path d={`M${50 + 39 * c} ${33.5 + 11.8 * n}L${50 + 46 * c} ${34 + 14.5 * n}`} stroke="#3a3a33" strokeWidth="0.5" /><circle cx={50 + 34 * Math.cos(((d + 15) * Math.PI) / 180)} cy={33 + 10 * Math.sin(((d + 15) * Math.PI) / 180)} r="0.9" fill="#2b2b25" stroke="#bdb6a0" strokeWidth="0.3" /></g>;
      })}
      {/* raised turret with ribs */}
      <path d="M22 24v8c0 4.5 13 8 28 8s28-3.5 28-8v-8z" fill="url(#holo-side)" />
      {[26, 31, 37, 44, 51, 58, 65, 70, 74].map((x) => <path key={x} d={`M${x} ${27 + 6 * Math.sin((Math.PI * (x - 22)) / 56)}v5`} stroke="#15150f" strokeWidth="1" />)}
      <ellipse cx="50" cy="24" rx="28" ry="9" fill="url(#holo-top)" />
      <ellipse cx="50" cy="24" rx="28" ry="9" fill="none" stroke="#e0d8bd" strokeWidth="0.4" opacity="0.7" />
      {/* lens: collar, bezel, glass and its glint */}
      <ellipse cx="50" cy="23.5" rx="19" ry="6.2" fill="#2a2b25" />
      <ellipse cx="50" cy="22.5" rx="17" ry="5.5" fill="url(#holo-side)" />
      <ellipse cx="50" cy="22" rx="13" ry="4.2" fill="#0b120c" />
      <ellipse className="holo-glow" cx="50" cy="22" rx="10.5" ry="3.4" fill="url(#holo-lens)" style={{ filter: "drop-shadow(0 0 3px #3dff6e)" }} />
      <ellipse cx="46" cy="20.8" rx="3" ry="0.8" fill="#fff" opacity="0.7" />
      {/* green bounce on the metal */}
      <ellipse className="holo-glow" cx="50" cy="28" rx="34" ry="11" fill="#3cff78" fillOpacity="0.14" style={{ mixBlendMode: "screen" }} />
    </svg>
  );
}

export default function Hologram({ hidden, onOpen }) {
  const frame = useRef(null);
  const [scale, setScale] = useState(0);
  useEffect(() => {
    const watch = new ResizeObserver(([e]) => setScale(e.contentRect.width / 356));
    watch.observe(frame.current);
    return () => watch.disconnect();
  }, []);
  return (
    <div style={{ visibility: hidden ? "hidden" : "visible" }}>
      <Beam />
      <Disc />
      {/* the picture: a full-size player shrunk in 3D, tinted green, its darks see-through */}
      <div ref={frame} className="holo-glow pointer-events-none" style={{ ...box(SCREEN), mixBlendMode: "screen", perspective: "600px" }}>
        <div style={{ width: "100%", height: "100%", transform: "rotateY(-16deg) rotateX(3deg)" }}>
          <div style={{ width: 356, height: 200, transformOrigin: "0 0", transform: `scale(${scale})`, position: "relative" }}>
            {/* light spilling past the edges */}
            <div className="absolute" style={{ inset: -14, borderRadius: 60, background: "radial-gradient(closest-side, rgba(90,255,130,0.55) 55%, rgba(60,255,120,0))", filter: "blur(18px)" }} />
            <div style={{ position: "relative", maskImage: FEATHER, maskComposite: "intersect", WebkitMaskImage: FEATHER, WebkitMaskComposite: "source-in", filter: "grayscale(1) sepia(1) hue-rotate(65deg) saturate(4) brightness(1.05)", opacity: 0.92 }}>
            <iframe title="Hologram video" tabIndex={-1} src={embed(`autoplay=${still ? 0 : 1}&mute=1&controls=0&loop=1&playlist=${VIDEO}`)} allow="autoplay; encrypted-media" style={{ width: 356, height: 200, border: 0 }} />
            <div className="absolute inset-0" style={{ background: "repeating-linear-gradient(rgba(0,0,0,0.45) 0 2px, transparent 2px 6px)" }} />
              {/* the corners go soft and washed out */}
              <div className="absolute inset-0" style={{ backdropFilter: "blur(5px) brightness(1.3)", WebkitBackdropFilter: "blur(5px) brightness(1.3)", maskImage: "radial-gradient(closest-side, transparent 68%, #000 125%)", WebkitMaskImage: "radial-gradient(closest-side, transparent 68%, #000 125%)" }} />
            </div>
          </div>
        </div>
      </div>
      <button aria-label="Watch the hologram" title="Watch" className="absolute cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-green-200" style={box([SCREEN[0], SCREEN[1], SCREEN[2], DISC[3]])} onClick={(e) => { e.currentTarget.blur(); onOpen(); }} />
    </div>
  );
}
