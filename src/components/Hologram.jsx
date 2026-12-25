import { useEffect, useRef, useState } from "react";

// A little projector on the notepad that floats a live YouTube player above itself. Positions are fractions of the frame.
// ?holo=<video id> tries another video
const asked = new URLSearchParams(window.location.search).get("holo");
export const VIDEO = /^[\w-]{11}$/.test(asked ?? "") ? asked : "aqz-KE-bpKQ"; // placeholder: Blender's Big Buck Bunny
const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
export const embed = (params) => `https://www.youtube-nocookie.com/embed/${VIDEO}?playsinline=1&rel=0&${params}`;

export const DISC = [0.5835, 0.562, 0.6235, 0.606]; // left, top, right, bottom: sits on the notepad
export const SCREEN = [0.562, 0.392, 0.647, 0.478];
const pct = (n) => `${n * 100}%`;
const box = ([x0, y0, x1, y1]) => ({ position: "absolute", left: pct(x0), top: pct(y0), width: pct(x1 - x0), height: pct(y1 - y0) });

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
      {/* the light: a cone from the lens to the bottom edge of the picture */}
      <div aria-hidden="true" className="holo-glow pointer-events-none" style={{ ...box([SCREEN[0], SCREEN[3] - 0.004, SCREEN[2], 0.579]), clipPath: "polygon(2% 0, 98% 0, 55% 100%, 45% 100%)", background: "linear-gradient(to top, rgba(150,255,170,0.75), rgba(60,255,120,0.22) 45%, rgba(60,255,120,0.04))" }} />
      <svg aria-hidden="true" className="pointer-events-none" style={box(DISC)} viewBox="0 0 100 62" preserveAspectRatio="none">
        <ellipse cx="50" cy="48" rx="50" ry="13" fill="rgba(0,0,0,0.45)" />
        <path d="M4 33v9c0 8 21 14 46 14s46-6 46-14v-9z" fill="#3a3c3a" />
        <ellipse cx="50" cy="33" rx="46" ry="15" fill="#77796f" />
        <path d="M22 24v7c0 4 13 8 28 8s28-4 28-8v-7z" fill="#4b4e49" />
        <ellipse cx="50" cy="24" rx="28" ry="9" fill="#8c8f83" />
        <ellipse cx="50" cy="23" rx="15" ry="5" fill="#1d2b20" />
        <ellipse className="holo-glow" cx="50" cy="23" rx="9" ry="3" fill="#b6ffbf" style={{ filter: "drop-shadow(0 0 3px #3dff6e)" }} />
        {[14, 30, 70, 86].map((x) => <circle key={x} cx={x} cy={x < 20 || x > 80 ? 42 : 48} r="1.6" fill="#7dff9a" />)}
      </svg>
      {/* the picture: a full-size player shrunk in 3D, tinted green, its darks see-through */}
      <div ref={frame} className="holo-glow pointer-events-none" style={{ ...box(SCREEN), mixBlendMode: "screen", perspective: "600px" }}>
        <div style={{ width: "100%", height: "100%", transform: "rotateY(-16deg) rotateX(3deg)" }}>
          <div style={{ width: 356, height: 200, transformOrigin: "0 0", transform: `scale(${scale})`, position: "relative", filter: "grayscale(1) sepia(1) hue-rotate(65deg) saturate(4) brightness(1.05)", opacity: 0.92, boxShadow: "0 0 28px 4px rgba(60,255,120,0.55)" }}>
            <iframe title="Hologram video" tabIndex={-1} src={embed(`autoplay=${still ? 0 : 1}&mute=1&controls=0&loop=1&playlist=${VIDEO}`)} allow="autoplay; encrypted-media" style={{ width: 356, height: 200, border: 0 }} />
            <div className="absolute inset-0" style={{ background: "repeating-linear-gradient(rgba(0,0,0,0.45) 0 2px, transparent 2px 6px)" }} />
          </div>
        </div>
      </div>
      <button aria-label="Watch the hologram" title="Watch" className="absolute cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-green-200" style={box([SCREEN[0], SCREEN[1], SCREEN[2], DISC[3]])} onClick={(e) => { e.currentTarget.blur(); onOpen(); }} />
    </div>
  );
}
