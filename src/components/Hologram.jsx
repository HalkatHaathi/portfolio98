import { useEffect, useRef, useState } from "react";
import loadYouTubeIframeApi from "../utils/loadYouTubeIframeApi";
import { live, position } from "../utils/nowPlaying";

// A little projector on the desk that floats what the owner is playing above itself. Positions are fractions of the frame.
// ?holo=<video id> stands in for the live signal, to try a video
const asked = new URLSearchParams(window.location.search).get("holo");
const TRIAL = /^[\w-]{11}$/.test(asked ?? "") ? { id: asked, t: 0, playing: true, at: Date.now() } : null;
export const embed = (id, params) => `https://www.youtube-nocookie.com/embed/${id}?playsinline=1&rel=0&${params}`;

export const DISC = [0.2925, 0.578, 0.3325, 0.622]; // left, top, right, bottom: on the left of the desk, under the lamp
export const SCREEN = [0.27, 0.408, 0.355, 0.494];
// fades the picture out at all four sides
const FEATHER = "linear-gradient(to right, transparent, #000 9%, #000 91%, transparent), linear-gradient(transparent, #000 13%, #000 87%, transparent)";
const pct = (n) => `${n * 100}%`;
const box = ([x0, y0, x1, y1]) => ({ position: "absolute", left: pct(x0), top: pct(y0), width: pct(x1 - x0), height: pct(y1 - y0) });

// How that patch of desk changes in the renders (public/room/{on,off}_0*.jpg), against the lamp-lit golden-hour still
const LIGHT = {
  on: { open: [1, 1, 1], closed: [0.93, 0.93, 0.92], night: [0.92, 0.92, 0.92] },
  off: { open: [0.42, 0.28, 0.16], closed: [0.28, 0.19, 0.12], night: [0.14, 0.1, 0.08] },
};

// called by the room every frame. curtain: 0 open .. 1 drawn; night, day: see utils/daylight
export function lightHologram(root, { curtain, night, day, lampOn }) {
  const mix = (a, b, t) => a + (b - a) * t;
  const l = LIGHT[lampOn ? "on" : "off"];
  const [r, g, b] = l.open.map((c, i) => mix(mix(c * (1 + 0.08 * day), l.closed[i], curtain), l.night[i], night));
  const dark = Math.max(curtain, night, lampOn ? 0 : 0.8);
  root.querySelector("feColorMatrix").setAttribute("values", `${r} 0 0 0 0  0 ${g} 0 0 0  0 0 ${b} 0 0  0 0 0 1 0`);
  // its own light shows more in a dark room, and washes out by day
  root.querySelector("[data-beam]").style.opacity = mix(1 - 0.3 * day, 1, dark) * (0.8 + 0.2 * dark);
  root.querySelector("[data-spill]").setAttribute("fill-opacity", 0.1 + 0.22 * dark);
}

// streaks of the beam: [where it reaches on the picture 0-100, width there, strength, seconds per jitter]. The gaps between them are on purpose
const STREAKS = [
  [0, 3, 0.7, 2.3], [4.5, 1, 0.9, 1.1], [6.5, 4, 0.3, 3.1], [13, 0.8, 0.8, 0.7], [15, 2.5, 0.5, 1.9], // gap
  [24, 1.2, 0.9, 2.7], [26.5, 5, 0.25, 1.5], [33, 0.7, 1, 0.9], [35, 2, 0.45, 2.1], // gap
  [43, 6, 0.2, 3.3], [46, 0.8, 0.85, 1.2], [50.5, 1.5, 0.7, 0.8], [53, 3, 0.35, 2.5], // gap
  [62, 0.9, 1, 1.4], [64, 4, 0.4, 2.9], [69.5, 0.6, 0.75, 0.6], // gap
  [77, 2.5, 0.65, 1.7], [81, 0.8, 0.95, 1], [83, 5, 0.25, 3.7], [91, 1.2, 0.8, 1.3], [95, 4, 0.5, 2],
];
// dust caught in the light: [x, y, radius]
const MOTES = [[30, 22, 0.7], [62, 38, 0.5], [47, 57, 0.8], [71, 14, 0.4], [40, 74, 0.4], [55, 30, 0.35]];

function Beam() {
  return (
    <svg data-beam aria-hidden="true" className="pointer-events-none" style={{ ...box([SCREEN[0], SCREEN[3] - 0.004, SCREEN[2], DISC[1] + 0.017]), mixBlendMode: "screen", overflow: "visible", filter: "blur(1.1px)" }} viewBox="0 0 100 100" preserveAspectRatio="none">
      <defs>
        <linearGradient id="holo-beam" x1="0" y1="1" x2="0" y2="0" gradientUnits="objectBoundingBox">
          <stop offset="0" stopColor="#d8ffdd" stopOpacity="0.95" />
          <stop offset="0.3" stopColor="#57ff84" stopOpacity="0.5" />
          <stop offset="1" stopColor="#3cff78" stopOpacity="0.08" />
        </linearGradient>
      </defs>
      <g className="holo-glow">
      <path d="M2 0H98L54 100H46Z" fill="url(#holo-beam)" opacity="0.08" />
      {STREAKS.map(([x, w, o, t]) => (
        <g key={x} opacity={o}>
          <path className="holo-streak" d={`M${x} 0h${w}L${46 + ((x + w) * 8) / 100} 100L${46 + (x * 8) / 100} 100Z`} fill="url(#holo-beam)" style={{ animationDuration: `${t}s`, animationDelay: `-${x / 40}s` }} />
        </g>
      ))}
      {[18, 46, 63].map((y) => <rect key={y} className="holo-band" x={50 - 4 - (48 - 4) * (1 - y / 100)} y={y} width={8 + 88 * (1 - y / 100)} height="1.2" fill="#b6ffbf" opacity="0.35" style={{ animationDelay: `-${y / 20}s` }} />)}
      {MOTES.map(([x, y, r]) => <ellipse key={x} className="holo-streak" cx={x} cy={y} rx={r} ry={r * 1.6} fill="#e4ffe7" style={{ animationDuration: `${1 + r * 2}s` }} />)}
      </g>
    </svg>
  );
}

// rounded and softly shaded, and slightly out of focus, like the rendered things around it
function Disc({ on }) {
  return (
    <svg aria-hidden="true" className="pointer-events-none" style={{ ...box(DISC), overflow: "visible", filter: "blur(0.55px) saturate(0.9)" }} viewBox="0 0 100 62" preserveAspectRatio="none">
      <defs>
        <filter id="holo-lit" x="-30%" y="-30%" width="160%" height="160%" colorInterpolationFilters="sRGB">
          <feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 1 0" />
        </filter>
        {/* warm lamp light from the left, falling off into shade */}
        <linearGradient id="holo-side">
          <stop offset="0" stopColor="#8a755a" /><stop offset="0.16" stopColor="#c4b193" /><stop offset="0.45" stopColor="#7b705f" /><stop offset="0.82" stopColor="#453f36" /><stop offset="1" stopColor="#5b5142" />
        </linearGradient>
        <radialGradient id="holo-top" cx="0.28" cy="0.28" r="0.85">
          <stop offset="0" stopColor="#e3d2b0" /><stop offset="0.5" stopColor="#a3957b" /><stop offset="1" stopColor="#5f5749" />
        </radialGradient>
        <radialGradient id="holo-lens" cx="0.42" cy="0.36">
          <stop offset="0" stopColor="#f2fff0" /><stop offset="0.35" stopColor="#86f59c" /><stop offset="0.8" stopColor="#2f8a49" /><stop offset="1" stopColor="#123c20" />
        </radialGradient>
      </defs>
      {/* the solid parts take the room's light; its own lamps and lens do not */}
      <g filter="url(#holo-lit)">
      {/* contact shadow: tight under the base, wide and faint around it */}
      <ellipse cx="55" cy="51" rx="56" ry="13" fill="#140a02" opacity="0.4" style={{ filter: "blur(3px)" }} />
      <ellipse cx="51" cy="52" rx="45" ry="8" fill="#140a02" opacity="0.6" style={{ filter: "blur(1px)" }} />
      <path d="M88 36C104 33 106 47 121 41" fill="none" stroke="#231d18" strokeWidth="3.2" strokeLinecap="round" />
      {/* chunky base with a bevelled lip */}
      <path d="M3 34v7c0 9 21 15 47 15s47-6 47-15v-7z" fill="url(#holo-side)" />
      <path d="M7 46c6 6 23 10 43 10s37-4 43-10" fill="none" stroke="#211c16" strokeWidth="2.4" opacity="0.55" />
      <ellipse cx="50" cy="34" rx="47" ry="15" fill="url(#holo-top)" />
      <path d="M4 34c1 8 21 14.5 46 14.5s45-6.5 46-14.5" fill="none" stroke="#f3e2bd" strokeWidth="1.3" opacity="0.6" strokeLinecap="round" />
      <ellipse cx="50" cy="33.5" rx="35" ry="10.5" fill="#4a4338" opacity="0.55" />
      {/* a few fat rivets and two status lamps */}
      {[[11, 34], [23, 42], [77, 42], [89, 34]].map(([x, y]) => <g key={x}><ellipse cx={x} cy={y} rx="3" ry="2" fill="#4c4438" /><ellipse cx={x - 0.6} cy={y - 0.6} rx="1.7" ry="1" fill="#e6d5b2" /></g>)}
      </g>
      {[36, 64].map((x) => <g key={x}><ellipse cx={x} cy="50.5" rx="3.4" ry="2.2" fill="#231e17" /><ellipse className={on ? "holo-streak" : undefined} cx={x} cy="50.5" rx="2" ry="1.3" fill={on ? "#8dffa4" : "#2c5236"} style={on ? { animationDuration: `${x / 24}s`, filter: "drop-shadow(0 0 2px #3dff6e)" } : undefined} /></g>)}
      <g filter="url(#holo-lit)">
      {/* domed turret */}
      <path d="M23 24v7c0 5 12 9 27 9s27-4 27-9v-7z" fill="url(#holo-side)" />
      <ellipse cx="50" cy="24" rx="27" ry="9.5" fill="url(#holo-top)" />
      <path d="M24 25c2 5 13 8.5 26 8.5s24-3.5 26-8.5" fill="none" stroke="#f3e2bd" strokeWidth="1" opacity="0.55" strokeLinecap="round" />
      {/* fat collar and a glass dome for a lens */}
      <ellipse cx="50" cy="23" rx="18" ry="6.2" fill="#4b4438" />
      <ellipse cx="50" cy="21.8" rx="15" ry="5" fill="url(#holo-side)" />
      </g>
      <path className={on ? "holo-glow" : undefined} d="M38 21.5c0-10 24-10 24 0c0 5-24 5-24 0z" fill="url(#holo-lens)" style={{ filter: on ? "drop-shadow(0 0 4px #3dff6e)" : "brightness(0.45) saturate(0.6)" }} />
      <ellipse cx="45" cy="17.5" rx="3.4" ry="1.5" fill="#fff" opacity="0.8" />
      <ellipse data-spill className="holo-glow" cx="50" cy="28" rx="36" ry="12" fill="#3cff78" fillOpacity="0.13" style={{ mixBlendMode: "screen", filter: "blur(2px)", display: on ? undefined : "none" }} />
    </svg>
  );
}

// what the owner is playing right now, asked for only while this visitor has the projector on
function useSignal(on) {
  const [signal, setSignal] = useState(null);
  useEffect(() => {
    if (!on) return undefined;
    if (TRIAL) {
      setSignal({ ...TRIAL });
      return undefined;
    }
    let gone = false;
    const pull = () =>
      fetch("/api/nowplaying")
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null)
        .then((j) => !gone && setSignal(live(j?.state, Date.now())));
    pull();
    const timer = setInterval(pull, 4000);
    return () => {
      gone = true;
      clearInterval(timer);
      setSignal(null);
    };
  }, [on]);
  return on ? signal : null;
}

// a YouTube player that keeps step with the signal
function Player({ signal, audible, onFail }) {
  const host = useRef(null);
  const player = useRef(null);
  const loaded = useRef(signal.id);
  const fail = useRef(onFail);
  fail.current = onFail;
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let gone = false;
    const el = host.current.appendChild(document.createElement("div")); // the API swaps this for its iframe
    loadYouTubeIframeApi().then((YT) => {
      if (gone) return;
      player.current = new YT.Player(el, {
        width: 356,
        height: 200,
        host: "https://www.youtube-nocookie.com",
        videoId: loaded.current,
        playerVars: { autoplay: 1, mute: 1, controls: 0, playsinline: 1, rel: 0 },
        events: {
          onReady: (e) => {
            Object.assign(e.target.getIframe(), { title: "Hologram video", tabIndex: -1 });
            setReady(true);
          },
          onError: () => fail.current(loaded.current), // e.g. the uploader forbids embedding
          onAutoplayBlocked: (e) => {
            e.target.mute();
            e.target.playVideo();
          },
        },
      });
    });
    return () => {
      gone = true;
      player.current?.destroy();
      player.current = null;
    };
  }, []);
  useEffect(() => {
    const p = player.current;
    if (!ready || !p) return;
    const at = position(signal, Date.now());
    if (loaded.current !== signal.id) {
      loaded.current = signal.id;
      p.loadVideoById({ videoId: signal.id, startSeconds: at });
    } else if (Math.abs(p.getCurrentTime() - at) > 2.5) p.seekTo(at, true);
    if (signal.playing) p.playVideo();
    else p.pauseVideo();
  }, [ready, signal]);
  useEffect(() => {
    if (!ready || !player.current) return;
    if (audible) player.current.unMute();
    else player.current.mute();
  }, [ready, audible]);
  return <div ref={host} style={{ width: 356, height: 200 }} />;
}

export default function Hologram({ root, hidden, on, onToggle, audible, onOpen }) {
  const frame = useRef(null);
  const [scale, setScale] = useState(0);
  useEffect(() => {
    const watch = new ResizeObserver(([e]) => setScale(e.contentRect.width / 356));
    watch.observe(frame.current);
    return () => watch.disconnect();
  }, []);
  const signal = useSignal(on);
  const [failed, setFailed] = useState(null);
  const video = signal && signal.id !== failed ? signal : null;
  const open = (e, then) => {
    e.currentTarget.blur();
    then();
  };
  return (
    <div ref={root} style={{ visibility: hidden ? "hidden" : "visible" }}>
      <div style={{ display: on ? "contents" : "none" }}>
        {/* shades the lamp-lit wall behind, or the light has nothing to show against */}
        <div className="pointer-events-none" style={{ ...box([SCREEN[0] - 0.014, SCREEN[1] - 0.022, SCREEN[2] + 0.014, DISC[1] + 0.012]), background: "radial-gradient(closest-side, rgba(3,14,6,0.8) 62%, rgba(3,14,6,0))" }} />
        <Beam />
      </div>
      <Disc on={on} />
      {/* the picture: a full-size player shrunk in 3D, tinted green, its darks see-through */}
      <div ref={frame} className="holo-glow pointer-events-none" style={{ ...box(SCREEN), mixBlendMode: "screen", perspective: "600px", visibility: on ? undefined : "hidden" }}>
        <div style={{ width: "100%", height: "100%", transform: "rotateY(16deg) rotateX(3deg)" }}>
          <div style={{ width: 356, height: 200, transformOrigin: "0 0", transform: `scale(${scale})`, position: "relative" }}>
            {/* light spilling past the edges */}
            <div className="absolute" style={{ inset: -14, borderRadius: 60, background: "radial-gradient(closest-side, rgba(90,255,130,0.55) 55%, rgba(60,255,120,0))", filter: "blur(18px)" }} />
            <div style={{ position: "relative", height: 200, maskImage: FEATHER, maskComposite: "intersect", WebkitMaskImage: FEATHER, WebkitMaskComposite: "source-in", filter: "grayscale(1) sepia(1) hue-rotate(65deg) saturate(4) brightness(1.05)", opacity: 0.92 }}>
              {on && (video ? (
                <Player signal={video} audible={audible} onFail={setFailed} />
              ) : (
                <div className="holo-static">
                  <span>NO SIGNAL</span>
                </div>
              ))}
              <div className="absolute inset-0" style={{ background: "repeating-linear-gradient(rgba(0,0,0,0.45) 0 2px, transparent 2px 6px)" }} />
              {/* the corners go soft and washed out */}
              <div className="absolute inset-0" style={{ backdropFilter: "blur(5px) brightness(1.3)", WebkitBackdropFilter: "blur(5px) brightness(1.3)", maskImage: "radial-gradient(closest-side, transparent 68%, #000 125%)", WebkitMaskImage: "radial-gradient(closest-side, transparent 68%, #000 125%)" }} />
            </div>
          </div>
        </div>
      </div>
      {video && (
        <button aria-label="Watch the hologram" title="Watch" className="absolute cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-green-200" style={box(SCREEN)} onClick={(e) => open(e, () => onOpen({ id: video.id, start: Math.floor(position(video, Date.now())) }))} />
      )}
      <button aria-label="Hologram projector" aria-pressed={on} title={on ? "Turn the projector off" : "Turn the projector on"} className="absolute cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-green-200" style={box(DISC)} onClick={(e) => open(e, onToggle)} />
    </div>
  );
}
