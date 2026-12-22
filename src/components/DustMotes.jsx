import { useEffect, useRef } from "react";

// A little dust catching the light: drawn over the room's pictures, only inside the two beams, as fractions of the frame.
const BEAMS = [
  // from the window down and across towards the desk
  { key: "sun", colour: "255,222,170", count: 250, shape: [[0.63, 0.06], [0.8, 0.04], [0.66, 0.72], [0.42, 0.7]] },
  // the cone under the lamp's shade
  { key: "lamp", colour: "255,226,160", count: 90, shape: [[0.245, 0.41], [0.315, 0.41], [0.37, 0.57], [0.21, 0.57]] },
];
const [W, H] = [1600, 900];
const mix = (a, b, t) => a + (b - a) * t;
// (u, v) across and down a four-cornered beam
const place = ([tl, tr, br, bl], u, v) => [0, 1].map((i) => mix(mix(tl[i], tr[i], u), mix(bl[i], br[i], u), v));
const wrap = (n) => ((n % 1) + 1) % 1;

export default function DustMotes({ light, hidden }) {
  const canvas = useRef(null);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const g = canvas.current.getContext("2d");
    const motes = BEAMS.flatMap((beam) => Array.from({ length: beam.count }, () => ({
      beam, u: Math.random(), v: Math.random(), r: 0.35 + Math.random() ** 3 * 0.8, phase: Math.random() * 7, fall: 0.004 + Math.random() * 0.01, drift: (Math.random() - 0.5) * 0.012,
    })));
    let frame = 0;
    const draw = (now) => {
      const t = now / 1000;
      const { sun = 1, lampOn } = light.current;
      const level = { sun, lamp: lampOn ? 1 : 0 };
      g.clearRect(0, 0, W, H);
      for (const m of motes) {
        const u = wrap(m.u + t * m.drift + Math.sin(t * 0.3 + m.phase) * 0.03);
        const v = wrap(m.v + t * m.fall + Math.cos(t * 0.23 + m.phase) * 0.02);
        // fade at the edges of the beam, so nothing pops in or out, and twinkle as each speck turns
        const alpha = level[m.beam.key] * Math.sin(Math.PI * u) * Math.sin(Math.PI * v) * (0.45 + 0.35 * Math.sin(t * 1.3 + m.phase * 3));
        if (alpha <= 0.01) continue;
        const [x, y] = place(m.beam.shape, u, v);
        g.fillStyle = `rgba(${m.beam.colour},${alpha})`;
        g.beginPath();
        g.arc(x * W, y * H, m.r, 0, Math.PI * 2);
        g.fill();
      }
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [light]);
  return <canvas ref={canvas} width={W} height={H} aria-hidden="true" className="absolute inset-0 w-full h-full pointer-events-none" style={{ mixBlendMode: "screen", opacity: hidden ? 0 : 1, transition: "opacity 0.6s" }} />;
}
