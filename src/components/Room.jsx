import { useEffect, useRef, useState } from "react";
import { stepFan, fanFrame } from "../utils/fanSpeed";
import { drawClock } from "../utils/sevenSeg";
import { createRoomAudio } from "../utils/roomAudio";
import { POWERED, drawScreen, press, showing } from "../utils/power";
import { BOW, drawGlass, tubePath } from "../utils/tube";
import Hologram, { embed, lightHologram } from "./Hologram";
import StartLogo from "../assets/icons/Desktop/Start.png";
import RubiksCube from "./RubiksCube";
import GameBoy from "./GameBoy";
import RadioSet from "./RadioSet";
import DustMotes from "./DustMotes";
import { createRadio } from "../utils/radio";
import { daylight } from "../utils/daylight";

// The room is rendered in Blender (blender/render_site.sh). The fan blades, clock and CRT glow are drawn live.
const W = 1920;
const H = 1080;
const STEP = 1 / 120;
const DEG_PER_PX = 0.3; // how fast dragging the shade tilts it

const nearest = (list, angle) => list.reduce((a, b) => (Math.abs(b.angle - angle) < Math.abs(a.angle - angle) ? b : a));

// old tube: scanlines, mains flicker, a slow rolling bar and a flicker of noise, clipped to the screen quad
function drawCrt(g, quad, t) {
  g.save();
  g.beginPath();
  quad.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)));
  g.closePath();
  g.clip();
  const xs = quad.map((p) => p.x);
  const ys = quad.map((p) => p.y);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const h = y1 - y0;
  g.fillStyle = "rgba(0,0,0,0.16)";
  for (let y = y0; y < y1; y += 3) g.fillRect(x0, y, x1 - x0, 1);
  g.fillStyle = `rgba(255,255,255,${0.025 + 0.03 * Math.sin(t * 0.06 * 60) ** 2})`; // 60 Hz flicker
  g.fillRect(x0, y0, x1 - x0, h);
  const roll = y0 + ((t * 0.00012) % 1) * (h + 40) - 20; // rolling brighter bar
  const bar = g.createLinearGradient(0, roll - 14, 0, roll + 14);
  bar.addColorStop(0, "rgba(255,255,255,0)");
  bar.addColorStop(0.5, "rgba(255,255,255,0.07)");
  bar.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = bar;
  g.fillRect(x0, roll - 14, x1 - x0, 28);
  // rare horizontal tear: a thin lit line that jumps sideways
  if (Math.sin(t * 0.0013) > 0.985) {
    g.fillStyle = "rgba(255,255,255,0.18)";
    g.fillRect(x0 + Math.random() * 6 - 3, y0 + Math.random() * h, x1 - x0, 1.5);
  }
  g.restore();
}

// things worth finding; the corner counter goes up the first time each is used
// the Rubik's cube on the desk; kept here because hotspots.json is rewritten by every render
// start a picture (if it has not been started) and resolve once it is in, or has failed
const load = (im, url) =>
  new Promise((done) => {
    if (!im.getAttribute("src")) im.src = url;
    if (im.complete) return done();
    im.addEventListener("load", done, { once: true });
    im.addEventListener("error", done, { once: true });
  });

const DESK_CUBE = { kind: "cube", box: [0.478, 0.565, 0.506, 0.607] };
// the Game Boy on the chair: what you can click, and the four corners of its screen
// shortcut: windows narrower than about 16:9 crop the chair out of view, a phone layout needs its own way in
const GAMEBOY_BOX = [0.861, 0.913, 0.914, 0.977];
// the opening in the bezel is a little larger than the flat screen quad the render reports
const opening = (left, top, w, h) => ({ left: left - w * 0.017, top: top - h * 0.026, w: w * 1.034, h: h * 1.046 });

// switches and lamps on the desk hardware, as fractions of the frame (measured on the render)
const POWER_BUTTONS = [
  ["ups", "UPS: computer on / off", [0.335, 0.809, 0.386, 0.908]],
  ["pc", "Computer on / off", [0.521, 0.698, 0.589, 0.917]],
  ["restart", "Restart", [0.554, 0.865, 0.569, 0.902]], // on top of the tower's own button
  ["mon", "Monitor on / off", [0.405, 0.548, 0.49, 0.574]],
];
// the pictures have these lit; [x, y, what keeps it lit]
const LEDS = [[0.479, 0.5608, (p) => p.ups && p.mon], [0.3454, 0.8444, (p) => p.ups], [0.3517, 0.8444, (p) => p.ups]];
const GAMEBOY_SCREEN = "polygon(88.03% 92.3%, 90.24% 93.19%, 89.56% 94.89%, 87.33% 93.87%)";

// ?hour=13 previews another time of day
const hourParam = parseFloat(new URLSearchParams(window.location.search).get("hour"));
const hourNow = () => {
  if (Number.isFinite(hourParam)) return hourParam;
  const d = new Date();
  return d.getHours() + d.getMinutes() / 60;
};

const STARS = [[72, 6], [75, 14], [79, 4], [82, 19], [85, 9], [69, 22], [77, 27]].map(([x, y]) => `radial-gradient(circle at ${x}% ${y}%, rgba(255,255,255,0.8) 0, transparent 0.12%)`).join(",");

const boxPx = ({ left, top, w, h }) => ({ left, top, width: w, height: h });

export default function Room({ onEnter }) {
  const canvasRef = useRef(null);
  const fanCanvas = useRef(null);
  const wrap = useRef(null);
  const sim = useRef({ lampOn: true });
  const [closed, setClosed] = useState(false); // curtains drawn
  const curtainCanvas = useRef(null);
  const holo = useRef(null);
  const closedImg = useRef(null);
  const openImg = useRef(null);
  const nightSky = useRef(null);
  const nightImg = useRef(null);
  const zoomNight = useRef(null);
  const daySky = useRef(null);
  const [curBox, setCurBox] = useState(null); // where the curtain sprites sit in the room view
  // the cloth-simulated curtains: sprite frames (public/room/curtain), closedness per frame (meta) and where they are in a draw
  const cur = useRef({ meta: null, frames: null, state: "open", anim: null, drawn: "" });
  const stage = useRef(null);
  const [hot, setHot] = useState(null);
  const [lampOn, setLampOn] = useState(true);
  const [angle, setAngle] = useState(0);
  const tiltDrag = useRef(null);
  const [zoom, setZoom] = useState(null); // camera move onto the monitor: {s, tx, ty, ox, oy, box}
  const [site, setSite] = useState(false); // the desktop, shown inside the glass once the camera has settled
  const zoomRef = useRef(false);
  const origin = useRef(undefined); // kept after zooming out so the camera returns along the path it came
  const look = useRef({ x: 0, y: 0, tx: 0, ty: 0 }); // cursor lean
  const settle = useRef(0);
  const fan = useRef({ key: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 1, rps: 0, turn: 0 });
  const [fanKey, setFanKey] = useState(fan.current.key);
  const clockLit = useRef(false);
  const [lit, setLit] = useState(false);
  const [view, setView] = useState(null); // the poster, photo or note picked up for a closer look
  const open = (v) => {
    setView(v);
    audio.current?.paper();
  };
  useEffect(() => {
    if (!view) return undefined;
    const esc = (e) => e.key === "Escape" && setView(null);
    addEventListener("keydown", esc);
    return () => removeEventListener("keydown", esc);
  }, [view]);
  const [gbOn, setGbOn] = useState(false);
  const gbTimer = useRef(0);
  useEffect(() => () => clearTimeout(gbTimer.current), []);
  const openGameboy = () => {
    setGbOn(true);
    audio.current?.gameboy();
    clearTimeout(gbTimer.current);
    gbTimer.current = setTimeout(() => setView({ kind: "gameboy" }), 1100); // let the screen light up first
  };
  // a game brings its own sound: the radio and the room go quiet while the Game Boy is up
  const playing = view?.kind === "gameboy" || view?.kind === "holo"; // both bring their own sound
  const [projecting, setProjecting] = useState(false);
  useEffect(() => {
    if (!playing) return undefined;
    const wasOn = radio.current?.on;
    radio.current?.stop();
    audio.current?.setMuted(true);
    return () => {
      setGbOn(false);
      audio.current?.setMuted(muted.current);
      if (wasOn && !muted.current) radio.current?.play();
    };
  }, [playing]);
  // the room starts humming on load where the browser allows it; most block sound until the first click or key press
  const audio = useRef(null);
  const muted = useRef(false);
  const [mute, setMute] = useState(false);
  const radio = useRef(null);
  const [station, setStation] = useState(null); // name of the station playing, null when the radio is off
  const [volume, setVolume] = useState(1); // 1 is the set's normal level, up to 3x
  useEffect(() => {
    audio.current = createRoomAudio(new AudioContext());
    audio.current.setMuted(muted.current);
    radio.current = createRadio((el) => audio.current.wireRadio(el), setStation);
    // browsers keep sound off until a gesture; the radio itself only ever comes on from its own button
    const start = () => audio.current?.resume();
    // capture, so sound is running before the click's own handler wants to play something
    // browsers differ in which of these they count as the visitor's first gesture
    const gestures = ["pointerdown", "mousedown", "click", "touchend", "keydown"];
    gestures.forEach((g) => addEventListener(g, start, true));
    return () => {
      gestures.forEach((g) => removeEventListener(g, start, true));
      radio.current?.stop();
      audio.current?.close();
      audio.current = null;
    };
  }, []);
  const toggleMute = () => {
    muted.current = !muted.current;
    setMute(muted.current);
    audio.current?.setMuted(muted.current);
    if (muted.current) radio.current?.stop(); // no point streaming into silence
  };
  const changeVolume = (v) => {
    setVolume(v);
    audio.current?.setRadioVolume(v);
  };
  const toggleProjector = () => {
    if (!projecting) radio.current?.stop(); // what it projects has its own sound
    audio.current?.fanKey();
    setProjecting(!projecting);
  };
  const toggleRadio = () => {
    if (radio.current.on) return radio.current.stop();
    if (muted.current) toggleMute();
    radio.current.play();
  };
  const toggleClock = () => {
    clockLit.current = !clockLit.current;
    audio.current?.clock(clockLit.current);
    setLit(clockLit.current);
  };
  const pressKey = (i) => {
    fan.current.key = i;
    setFanKey(i);
    audio.current?.fanKey();
  };

  useEffect(() => {
    fetch("/room/hotspots.json")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(r.status))))
      .then(setHot)
      .catch(onEnter); // no renders: don't trap visitors on a black page
  }, [onEnter]);

  const [zbox, setZbox] = useState(null); // sharp crop of the monitor area, shown while the camera is on the monitor
  const zoomClosed = useRef(null);
  useEffect(() => {
    fetch("/room/zoom.json").then((r) => (r.ok ? r.json() : Promise.reject(new Error(r.status)))).then((j) => setZbox(j.box)).catch(() => {});
  }, []);

  const toggleCurtains = () => {
    const c = cur.current;
    if (!c.frames || c.anim || c.waiting) return; // nothing to move yet, or already moving
    const dir = c.state === "open" ? "close" : "open";
    c.waiting = true; // pressed before the cloth has downloaded: move as soon as it has
    Promise.all(c.frames[dir].map((im, i) => load(im, c.url(dir, i)))).then(() => {
      c.waiting = false;
      c.anim = { dir, t0: performance.now() };
      setClosed(dir === "close");
      audio.current?.curtains(dir === "close");
    });
  };
  const power = useRef({ ...POWERED });
  const live = useRef(null); // the running desktop inside the glass
  const glass = useRef(null); // the zoomed-in screen's own pane of glass
  const tubeState = useRef({ lit: true, at: -Infinity }); // when the picture last came or went
  const pushPower = (what) => {
    const before = power.current;
    const next = press(before, what, performance.now());
    power.current = next;
    audio.current?.fanKey(); // the switch's clack, dead or not
    // the thunk and whine belong to the set coming alive: a restart gets its own when the BIOS appears
    if ((next.pc && !before.pc) || (next.mon && !before.mon && next.ups)) audio.current?.powerOn();
    audio.current?.setTube(next.ups && next.mon);
  };
  const toggle = () => {
    sim.current.lampOn = !sim.current.lampOn;
    setLampOn(sim.current.lampOn);
    audio.current?.lamp(sim.current.lampOn);
  };

  const tilt = hot && nearest(hot.tilts, angle);
  const dark = daylight(hourNow()).night > 0;
  const curtain = hot?.tilts.find((t) => t.curtain)?.curtain;

  useEffect(() => {
    if (!hot) return undefined;
    const c = cur.current;
    fetch("/room/curtain/meta.json")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(r.status))))
      .then((meta) => {
        const url = (kind, i) => `/room/curtain/${kind}_${String(i).padStart(2, "0")}.webp`;
        const mk = (kind) => Array.from({ length: meta[kind].length }, () => new Image());
        c.meta = meta;
        c.url = url;
        c.frames = { close: mk("close"), open: mk("open") };
        // only the resting open pose up front; the moving frames wait their turn behind the room itself
        c.frames.open[meta.open.length - 1].src = url("open", meta.open.length - 1);
        setCurBox(meta.box);
      })
      .catch(() => {}); // no curtain renders: the room just has no moving curtains
    return undefined;
  }, [hot]);

  // a black cover until the pictures are in and lit for the hour: they are rendered at dusk and arrive one by one
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setReady(true), 30000); // a picture that never comes must not leave the room black
    return () => clearTimeout(t);
  }, []);

  // once the room is up, fetch what the visitor may ask for next, a few at a time and the likeliest first
  useEffect(() => {
    if (!ready || !hot) return undefined;
    const c = cur.current;
    const night = daylight(hourNow()).night > 0;
    const still = (t, lamp, sfx) => `/room/${lamp}_${t.angle}${sfx}.jpg`;
    const [rest, ...others] = [...hot.tilts].sort((a, b) => Math.abs(a.angle) - Math.abs(b.angle));
    const lit = night ? ["", "_night", "_closed"] : ["", "_closed"];
    const queue = [
      // the lamp switch
      ...lit.flatMap((sfx) => [still(rest, "off", sfx), `/room/fan_off${sfx}.webp`]),
      // the curtains
      `/room/fan_on_closed.webp`,
      ...(c.frames ? ["close", "open"].flatMap((kind) => c.frames[kind].map((im, i) => [c.url(kind, i), im])) : []),
      // tilting the lamp
      ...others.flatMap((t) => ["on", "off"].flatMap((lamp) => lit.map((sfx) => still(t, lamp, sfx)))),
    ];
    let stop = false;
    const next = () => {
      if (stop || !queue.length) return;
      const [url, im = new Image()] = [queue.shift()].flat();
      load(im, url).then(next);
    };
    for (let i = 0; i < 3; i++) next();
    return () => {
      stop = true;
    };
  }, [ready, hot]);

  useEffect(() => {
    if (!hot) return undefined;
    const s = sim.current;
    const c = cur.current;
    const g = canvasRef.current.getContext("2d");
    const fg = fanCanvas.current.getContext("2d");
    const sheets = Object.fromEntries(["on", "off"].flatMap((k) => ["", "_closed", "_night"].map((sfx) => [k + sfx, new Image()])));
    // a sheet is only fetched once its light is actually in the room
    const need = (name) => {
      if (!sheets[name].getAttribute("src")) sheets[name].src = `/room/fan_${name}.webp`;
      return sheets[name];
    };
    const mixer = document.createElement("canvas"); // one light's picture of the blades, put together before it is laid down
    const mg = mixer.getContext("2d");
    const drawFan = () => {
      const lamp = s.lampOn ? "on" : "off";
      if (!hot.fan) return;
      // the fan is lit by both stills' light, crossfaded by how shut the curtains are, so it changes smoothly with the room
      const k = s.fanK || 0;
      const n = s.night || 0;
      // until the night sheet has loaded, the drawn-curtain one stands in underneath it
      const haveNight = sheets[lamp + "_night"].naturalWidth > 0;
      const passes = (n >= 0.999 && haveNight ? [["_night", 1]] : [["", k >= 0.999 ? 0 : 1], ["_closed", k], ["_night", n]])
        .filter(([, alpha]) => alpha > 0.001)
        .map(([sfx, alpha]) => [need(lamp + sfx), alpha])
        .filter(([sh]) => sh.naturalWidth);
      const { rect, frames, cols } = hot.fan;
      const [x, y, w, h] = [rect[0] * W, rect[1] * H, (rect[2] - rect[0]) * W, (rect[3] - rect[1]) * H];
      const now = fanFrame(fan.current.turn, frames);
      // blend the next frame in by the fraction of a frame turned, so slow blades glide instead of ticking
      const exact = fan.current.turn * 3 * frames;
      const mix = exact - Math.floor(exact);
      // at speed, mix in the previous frames as motion blur. The weights add up to one, so whatever holds still (the cage) never pulses
      const ghosts = fan.current.rps > 1.2 ? [[0, 0.4], [3, 0.3], [6, 0.3]] : [[0, 1 - mix], [-1, mix]];
      if (!passes.length) return;
      if (mixer.width !== Math.ceil(w) || mixer.height !== Math.ceil(h)) [mixer.width, mixer.height] = [Math.ceil(w), Math.ceil(h)];
      // wipe first: painting over the last frame let the two lights pile up unevenly, which flickered at dusk
      fg.clearRect(x, y, w, h);
      passes.forEach(([sh, scale]) => {
        const tw = sh.naturalWidth / cols;
        const th = sh.naturalHeight / (frames / cols);
        mg.clearRect(0, 0, mixer.width, mixer.height);
        mg.globalCompositeOperation = "lighter"; // a true average: painting one over another thickened soft edges, then snapped back
        ghosts.forEach(([back, a]) => {
          const f = (now - back + frames * 3) % frames;
          mg.globalAlpha = a;
          // sample 1px inside the cell so its neighbours do not bleed in as thin lines
          mg.drawImage(sh, (f % cols) * tw + 1, Math.floor(f / cols) * th + 1, tw - 2, th - 2, w / tw, h / th, (w * (tw - 2)) / tw, (h * (th - 2)) / th);
        });
        // each light goes over the one before by its own share, the same however far the blades are between frames
        fg.globalAlpha = scale;
        fg.drawImage(mixer, x, y);
      });
    };
    // 24 fps through the simulated cloth; the room's lighting (closed still) fades in step with how shut the curtains are
    const drawCurtains = (now) => {
      if (!c.frames || !curtainCanvas.current) return;
      const kind = c.anim ? c.anim.dir : c.state === "closed" ? "close" : "open";
      const last = c.frames[kind].length - 1;
      const n = c.anim ? Math.min(Math.floor(((now - c.anim.t0) / 1000) * 24), last) : last;
      const k = c.anim ? c.meta[kind][n] : c.state === "closed" ? 1 : 0;
      if (c.anim && n >= last) {
        c.state = c.anim.dir === "close" ? "closed" : "open";
        c.anim = null;
      }
      // at night the window gives no light at all, so those pictures go over both of the others
      const { night, day } = daylight(hourNow());
      if (closedImg.current) closedImg.current.style.opacity = Math.max(k, night); // also the stand-in until night pictures exist
      if (zoomClosed.current) zoomClosed.current.style.opacity = Math.max(k, night);
      if (nightImg.current) nightImg.current.style.opacity = night;
      if (zoomNight.current) zoomNight.current.style.opacity = night;
      if (nightSky.current) nightSky.current.style.opacity = night;
      if (daySky.current) daySky.current.style.opacity = day * 0.92;
      if (openImg.current) openImg.current.style.filter = day ? `saturate(${1 - 0.22 * day}) brightness(${1 + 0.08 * day})` : "";
      // the cloth sprites were lit by the evening sun: dim and cool them
      curtainCanvas.current.style.filter = night ? `brightness(${1 - night * (0.65 - 0.25 * k)}) saturate(${1 - 0.35 * night})` : "";
      if (holo.current) lightHologram(holo.current, { curtain: k, night, day, lampOn: s.lampOn });
      s.fanK = Math.max(k, night);
      s.night = night;
      s.sun = (1 - k) * (1 - night); // how much of the window's light is in the room, for the dust
      const img = c.frames[kind][n];
      const key = `${kind}${n}`;
      if (!img.complete || !img.naturalWidth) return;
      const cv = curtainCanvas.current;
      if (c.cv !== cv) [c.cv, c.drawn] = [cv, ""]; // a remounted canvas starts blank
      if (c.drawn === key) return;
      if (cv.width !== img.naturalWidth) [cv.width, cv.height] = [img.naturalWidth, img.naturalHeight];
      cv.getContext("2d").clearRect(0, 0, cv.width, cv.height);
      cv.getContext("2d").drawImage(img, 0, 0);
      c.drawn = key;
    };
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const onMove = (e) => {
      look.current.tx = (e.clientX / innerWidth - 0.5) * 2;
      look.current.ty = (e.clientY / innerHeight - 0.5) * 2;
    };
    if (!still) addEventListener("pointermove", onMove);
    const logo = Object.assign(new Image(), { src: StartLogo });
    const skyMask = Object.assign(new Image(), { src: "/room/sky.webp" });
    let shown = false;
    const loaded = () =>
      c.drawn &&
      [openImg, closedImg, nightImg].every((r) => r.current?.complete) &&
      [skyMask, ...Object.values(sheets).filter((im) => im.getAttribute("src"))].every((im) => im.complete);
    let raf;
    let prev = performance.now();
    let pending = 0;
    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      pending = Math.min(pending + (now - prev) / 1000, 0.1);
      prev = now;
      // the room leans a little towards the cursor, eased so it glides
      const l = look.current;
      l.x += (l.tx - l.x) * 0.06;
      l.y += (l.ty - l.y) * 0.06;
      if (stage.current && !zoomRef.current) stage.current.style.transform = `translate3d(${l.x * -18}px, ${l.y * -10}px, 0) scale(1.05)`;
      for (; pending >= STEP; pending -= STEP) {
        stepFan(fan.current, STEP);
      }
      audio.current?.setFan(fan.current.rps);
      drawCurtains(now);
      drawFan();
      if (!shown && loaded()) {
        shown = true;
        setReady(true);
      }
      g.clearRect(0, 0, W, H);
      const quad = hot.screen.map(([x, y]) => ({ x: x * W, y: y * H }));
      const p = power.current;
      const view = showing(p, now);
      const on = view === "boot" || view === "desktop" || view === "shutdown";
      const t = tubeState.current;
      if (t.lit !== on) Object.assign(t, { lit: on, at: still ? -Infinity : now });
      const [xa, xb, ya, yb] = [Math.min(...quad.map((q) => q.x)), Math.max(...quad.map((q) => q.x)), Math.min(...quad.map((q) => q.y)), Math.max(...quad.map((q) => q.y))];
      const o = opening(xa, ya, xb - xa, yb - ya);
      const box = { x: o.left, y: o.top, w: o.w, h: o.h };
      if (!zoomRef.current) {
        g.save();
        const placed = new Path2D();
        placed.addPath(new Path2D(tubePath(box.w, box.h)), new DOMMatrix().translate(box.x, box.y));
        g.clip(placed);
        drawScreen(g, box, view, now - t.at, p, now, logo);
        if (on) drawCrt(g, quad, now);
        g.restore();
      }
      drawGlass(g, box, { off: !on, lamp: s.lampOn, night: s.night, lean: l });
      const dot = (x, y, r, color) => {
        g.fillStyle = color;
        g.beginPath();
        g.arc(x * W, y * H, r, 0, Math.PI * 2);
        g.fill();
      };
      LEDS.forEach(([x, y, lit]) => !lit(p) && dot(x, y, 5.5, "rgba(62,66,52,0.96)"));
      if (p.ups && p.pc) dot(0.573, 0.882, 3, "#8dff9a"); // the tower's own lamp, flickering with the disk while booting
      if ((view === "boot" || view === "shutdown") && Math.floor(now / 90) % 3) dot(0.573, 0.862, 3, "#ffb340");
      if (hot.clock) drawClock(g, hot.clock.map(([x, y]) => ({ x: x * W, y: y * H })), new Date(), clockLit.current);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("pointermove", onMove);
    };
  }, [hot]);

  const at = (e) => {
    const r = canvasRef.current.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
  };
  const onShade = (p) => {
    if (!tilt) return false;
    const [x0, y0, x1, y1] = tilt.shade;
    return p.x > x0 * W - 10 && p.x < x1 * W + 10 && p.y > y0 * H - 10 && p.y < y1 * H + 10;
  };
  const tiltTo = (deg) => {
    const all = hot.tilts.map((t) => t.angle);
    setAngle(Math.min(Math.max(deg, Math.min(...all)), Math.max(...all)));
  };

  // dragging the shade tilts it; a plain click on it switches the lamp
  const onPointerDown = (e) => {
    if (e.button !== 0 || !onShade(at(e))) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    tiltDrag.current = { y: e.clientY, angle, moved: 0 };
    e.currentTarget.style.cursor = "ns-resize";
  };
  const onPointerMove = (e) => {
    const d = tiltDrag.current;
    if (!d) {
      e.currentTarget.style.cursor = onShade(at(e)) ? "pointer" : "default";
      return;
    }
    d.moved = Math.max(d.moved, Math.abs(d.y - e.clientY));
    if (d.moved >= 4) tiltTo(d.angle + (d.y - e.clientY) * DEG_PER_PX);
  };
  const onPointerUp = () => {
    const d = tiltDrag.current;
    tiltDrag.current = null;
    if (d && d.moved < 4) toggle();
  };

  const enter = () => {
    if (showing(power.current, performance.now()) !== "desktop") return; // a dead or booting screen has nothing to look into
    audio.current?.powerOn();
    audio.current?.setNear(true);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return onEnter();
    // park the camera so the monitor sits mid-view, then show the desktop on the glass like looking through the tube
    const r = wrap.current.getBoundingClientRect();
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const [bw, bh] = [(x1 - x0) * r.width, (y1 - y0) * r.height];
    const s = Math.min((innerWidth * 0.7) / bw, (innerHeight * 0.7) / bh);
    const [ox, oy] = [((x0 + x1) / 2) * r.width, ((y0 + y1) / 2) * r.height];
    zoomRef.current = true;
    clearTimeout(settle.current);
    origin.current = `${ox}px ${oy}px`;
    // the zoom box above is measured on the unleaned room, so ease the parallax lean and its 5% scale-up away with the camera move
    stage.current.style.transition = "transform 1.4s cubic-bezier(0.6, 0, 0.3, 1)";
    stage.current.style.transform = "none";
    setZoom({ s, ox, oy, tx: innerWidth / 2 - (r.left + ox), ty: innerHeight / 2 - (r.top + oy), box: { left: (innerWidth - bw * s) / 2, top: (innerHeight - bh * s) / 2, w: bw * s, h: bh * s } });
  };
  const leave = () => {
    audio.current?.setNear(false);
    // one eased move back (the mirror of the way in); the cursor lean takes over once it has landed
    Object.assign(look.current, { x: 0, y: 0 });
    stage.current.style.transform = "translate3d(0px, 0px, 0) scale(1.05)";
    settle.current = setTimeout(() => {
      zoomRef.current = false;
      if (stage.current) stage.current.style.transition = "";
    }, 1400);
    setSite(false);
    setZoom(null);
  };
  useEffect(() => {
    if (!site) return undefined;
    const esc = (e) => e.key === "Escape" && leave();
    addEventListener("keydown", esc);
    return () => removeEventListener("keydown", esc);
  }, [site]);

  const pct = (n) => `${n * 100}%`;
  const tube = zoom && opening(zoom.box.left, zoom.box.top, zoom.box.w, zoom.box.h);
  useEffect(() => {
    const cv = glass.current;
    if (!site || !cv) return;
    [cv.width, cv.height] = [Math.round(tube.w), Math.round(tube.h)];
    drawGlass(cv.getContext("2d"), { x: 0, y: 0, w: cv.width, h: cv.height }, { off: false, lamp: sim.current.lampOn, night: daylight(hourNow()).night });
  }, [site]);
  const xs = hot?.screen.map((c) => c[0]);
  const ys = hot?.screen.map((c) => c[1]);

  const hole = hot && `polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, ${[...hot.screen, hot.screen[0]].map(([x, y]) => `${pct(x)} ${pct(y)}`).join(",")})`;

  return (
    <div className="fixed inset-0 overflow-hidden bg-black" style={{ zIndex: 1000 }}>
      <div
        ref={wrap}
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
        style={{ width: "max(100vw, 177.78vh)", height: "max(100vh, 56.25vw)" }}
      >
       <div ref={stage} className="absolute inset-0" style={{ willChange: "transform" }}>
        <div
          className="absolute inset-0"
          style={{
            transition: "transform 1.4s cubic-bezier(0.6, 0, 0.3, 1)",
            transformOrigin: origin.current,
            transform: zoom ? `translate(${zoom.tx}px, ${zoom.ty}px) scale(${zoom.s})` : undefined,
            pointerEvents: zoom ? "none" : undefined,
          }}
          onTransitionEnd={(e) => e.propertyName === "transform" && zoom && setSite(true)}
        >
        {tilt && (
          <>
            <img
              ref={openImg}
              src={`/room/${lampOn ? "on" : "off"}_${tilt.angle}.jpg`}
              alt="A desk with an old computer and a green banker's lamp in a room at dusk"
              className="absolute inset-0 w-full h-full"
              draggable={false}
            />
            {/* the same room lit as if the curtains were drawn, faded in as the cloth slides across */}
            <img
              ref={closedImg}
              src={ready || dark ? `/room/${lampOn ? "on" : "off"}_${tilt.angle}_closed.jpg` : undefined}
              alt=""
              className="absolute inset-0 w-full h-full"
              style={{ opacity: 0 }}
              draggable={false}
            />
            <img ref={nightImg} src={ready || dark ? `/room/${lampOn ? "on" : "off"}_${tilt.angle}_night.jpg` : undefined} alt="" className="absolute inset-0 w-full h-full" style={{ opacity: 0 }} draggable={false} />
            {zbox && (
              // a hole where the glass is: the crop's screen never lines up exactly with the still's, and fading one over the other ghosted
              <div className="absolute inset-0" style={{ opacity: zoom ? 1 : 0, transition: "opacity 0.9s ease-in", clipPath: hole }}>
                {["", "_closed", "_night"].map((c) => (
                  <img
                    key={c}
                    ref={{ _closed: zoomClosed, _night: zoomNight }[c]}
                    src={ready || dark ? `/room/zoom_${lampOn ? "on" : "off"}${c}.webp` : undefined}
                    alt=""
                    className="absolute"
                    style={{ left: pct(zbox[0]), top: pct(zbox[1]), width: pct(zbox[2]), height: pct(zbox[3]), opacity: c ? 0 : 1 }}
                    draggable={false}
                  />
                ))}
              </div>
            )}
            {/* other skies, cut to the outdoor backdrop that shows through the window (blender SKY=1) */}
            {[
              [daySky, "linear-gradient(to bottom, #6fa8e0 0%, #a9cdee 22%, #dcecf8 44%)"],
              [nightSky, `${STARS}, linear-gradient(to bottom, #050817 0%, #0c1230 25%, #1a2240 44%)`],
            ].map(([ref, background], i) => (
              <div
                key={i}
                ref={ref}
                className="absolute inset-0 pointer-events-none"
                style={{ opacity: 0, background, maskImage: "url(/room/sky.webp)", WebkitMaskImage: "url(/room/sky.webp)", maskSize: "100% 100%", WebkitMaskSize: "100% 100%" }}
              />
            ))}
            {hot && (
              <img
                src="/room/screen.webp"
                alt=""
                className="absolute"
                style={{ left: pct(Math.min(...xs)), top: pct(Math.min(...ys)), width: pct(Math.max(...xs) - Math.min(...xs)), height: pct(Math.max(...ys) - Math.min(...ys)), opacity: zoom ? 1 : 0, transition: "opacity 1.4s ease-in-out" }}
                draggable={false}
              />
            )}
            {curBox && (
              <canvas
                ref={curtainCanvas}
                className="absolute"
                style={{ left: pct(curBox[0]), top: pct(curBox[1]), width: pct(curBox[2]), height: pct(curBox[3]) }}
              />
            )}
          </>
        )}
        {hot && <canvas ref={fanCanvas} width={W} height={H} className="absolute inset-0 w-full h-full" />}
        {hot && <DustMotes light={sim} hidden={Boolean(zoom)} />}
        {hot && tilt && (
          <>
            <canvas
              ref={canvasRef}
              width={W}
              height={H}
              className="absolute inset-0 w-full h-full touch-none"
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
            />
            {[...(hot.views ?? []), DESK_CUBE].map((v, i) => (
              <button
                key={i}
                aria-label={v.kind === "note" ? "Read the note" : v.kind === "cube" ? "Play with the Rubik's cube" : `Look at the ${v.kind}`}
                className={`absolute cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-200 ${zoom ? "invisible" : ""}`}
                style={{ left: pct(v.box[0]), top: pct(v.box[1]), width: pct(v.box[2] - v.box[0]), height: pct(v.box[3] - v.box[1]) }}
                onClick={(e) => { e.currentTarget.blur(); open(v); }}
              />
            ))}
            {gbOn && <div className="gb-anim absolute inset-0 pointer-events-none" style={{ clipPath: GAMEBOY_SCREEN, background: "#9aa88a", animation: "gbLight 1s ease-out" }} />}
            <button
              aria-label="Play the Game Boy"
              className={`absolute cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-200 ${zoom ? "invisible" : ""}`}
              style={{ left: pct(GAMEBOY_BOX[0]), top: pct(GAMEBOY_BOX[1]), width: pct(GAMEBOY_BOX[2] - GAMEBOY_BOX[0]), height: pct(GAMEBOY_BOX[3] - GAMEBOY_BOX[1]) }}
              onClick={(e) => { e.currentTarget.blur(); openGameboy(); }}
            />
            <button
              aria-label="Power on the computer"
              className={`absolute cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-200 ${zoom ? "invisible" : ""}`}
              style={{ left: pct(Math.min(...xs)), top: pct(Math.min(...ys)), width: pct(Math.max(...xs) - Math.min(...xs)), height: pct(Math.max(...ys) - Math.min(...ys)) }}
              onClick={(e) => { e.currentTarget.blur(); enter(); }}
            />
            {POWER_BUTTONS.map(([what, label, [x0, y0, x1, y1]]) => (
              <button
                key={what}
                aria-label={label}
                title={label}
                className={`absolute cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-200 ${zoom ? "invisible" : ""}`}
                style={{ left: pct(x0), top: pct(y0), width: pct(x1 - x0), height: pct(y1 - y0) }}
                onClick={(e) => { if (e.detail) e.currentTarget.blur(); pushPower(what); }}
              />
            ))}
            {ready && view?.kind !== "holo" && <Hologram root={holo} hidden={Boolean(zoom)} on={projecting} onToggle={toggleProjector} audible={!mute && !station && !zoom && !playing} onOpen={(video) => setView({ kind: "holo", ...video })} />}
            {curtain && (
              <button
                aria-label={closed ? "Open the curtains" : "Close the curtains"}
                aria-pressed={closed}
                className="absolute cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-200"
                style={{ left: pct(curtain[0]), top: pct(curtain[1]), width: pct(curtain[2] - curtain[0]), height: pct(curtain[3] - curtain[1]) }}
                onClick={(e) => { if (e.detail) e.currentTarget.blur(); toggleCurtains(); }}
              />
            )}
            {hot.clock && (
              <button
                aria-label="Clock backlight"
                aria-pressed={lit}
                className="absolute cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-200"
                style={{ left: pct(hot.clock[0][0]), top: pct(hot.clock[0][1]), width: pct(hot.clock[1][0] - hot.clock[0][0]), height: pct(hot.clock[3][1] - hot.clock[0][1]) }}
                onClick={(e) => { if (e.detail) e.currentTarget.blur(); toggleClock(); }}
              />
            )}
            {hot.fan?.keys.map(([x0, y0, x1, y1], i) => (
              <button
                key={i}
                aria-label={i ? `Fan speed ${i}` : "Stop the fan"}
                aria-pressed={fanKey === i}
                className="absolute cursor-pointer rounded-sm hover:bg-white/30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-200"
                style={{ left: pct(x0), top: pct(y0), width: pct(x1 - x0), height: pct(y1 - y0), boxShadow: fanKey === i ? "inset 0 2px 5px rgba(0,0,0,0.7)" : "none" }}
                onClick={(e) => { if (e.detail) e.currentTarget.blur(); pressKey(i); }}
              />
            ))}
            <button
              aria-label="Switch the lamp"
              aria-pressed={lampOn}
              className="absolute pointer-events-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-200"
              style={{ left: pct(tilt.shade[0]), top: pct(tilt.shade[1]), width: pct(tilt.shade[2] - tilt.shade[0]), height: pct(tilt.shade[3] - tilt.shade[1]) }}
              onClick={toggle}
            />
            <div
              role="slider"
              tabIndex={0}
              aria-label="Tilt the lamp shade"
              aria-orientation="vertical"
              aria-valuemin={-30}
              aria-valuemax={30}
              aria-valuenow={tilt.angle}
              className="absolute pointer-events-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-200"
              style={{ left: pct(tilt.shade[0]), top: pct(tilt.shade[1]), width: pct(tilt.shade[2] - tilt.shade[0]), height: pct(tilt.shade[3] - tilt.shade[1]) }}
              onKeyDown={(e) => {
                const step = { ArrowUp: 10, ArrowDown: -10 }[e.key];
                if (!step) return;
                e.preventDefault();
                tiltTo(tilt.angle + step);
              }}
            />
          </>
        )}
        </div>
       </div>
      </div>
      {site && zoom && (
        <>
          <div
            className="absolute overflow-hidden"
            style={{
              ...boxPx(tube),
              clipPath: `path("${tubePath(tube.w, tube.h)}")`,
            }}
          >
            {/* teal in the bulge, so the picture reaches the glass's edge without its corners being cut off */}
            <div ref={live} className="absolute inset-0" style={{ background: "#008080", opacity: 0, transition: "opacity 0.6s ease-in-out 0.6s" }}>
              <iframe
                title="Portfolio desktop"
                src="/?desktop"
                onLoad={() => { live.current.style.opacity = 1; }}
                // same size as blender/desktop.png, so it dissolves over the picture of itself; the delay lets the desktop mount
                style={{ width: 1168, height: 900, border: 0, transformOrigin: "0 0", transform: `scale(${(tube.w * (1 - 2 * BOW)) / 1168}, ${(tube.h - 2 * tube.w * BOW) / 900})`, position: "absolute", left: tube.w * BOW, top: tube.w * BOW }}
              />
            </div>
            {/* drawn here at the screen's own pixels: lines scaled down inside the frame showed as wide bands */}
            <div className="crt-screen" style={{ position: "absolute" }} aria-hidden="true" />
            <div
              className="absolute inset-0 pointer-events-none"
              style={{ animation: "roomPowerOn 1.6s ease-in", background: "repeating-linear-gradient(to bottom, rgba(0,0,0,0) 0, rgba(0,0,0,0) 2px, rgba(0,0,0,.08) 3px)" }}
            />
          </div>
          <canvas ref={glass} className="absolute pointer-events-none" style={boxPx(tube)} aria-hidden="true" />
          <button className="absolute top-4 left-4 text-amber-100/70 text-sm border border-amber-100/30 px-3 py-1 hover:bg-amber-100/10" onClick={leave}>
            back to the room (esc)
          </button>
        </>
      )}
      <RadioSet station={station} volume={volume} onVolume={changeVolume} onNext={() => radio.current.next()} onToggle={toggleRadio} />
      <button
        aria-pressed={mute}
        aria-label={mute ? "Unmute sound" : "Mute sound"}
        className="absolute top-14 right-4 text-amber-100/70 text-sm border border-amber-100/30 px-3 py-1 hover:bg-amber-100/10"
        onClick={toggleMute}
      >
        {mute ? "sound off" : "sound on"}
      </button>
      {view && (
        <div role="dialog" aria-modal="true" aria-label="Closer look" className="absolute inset-0 flex items-center justify-center bg-black/70" style={{ zIndex: 10 }} onClick={() => view.kind !== "cube" && view.kind !== "gameboy" && setView(null)}>
          {view.kind === "gameboy" ? (
            <div className="gb-anim" style={{ animation: "gbZoom 0.8s cubic-bezier(0.2, 0.7, 0.2, 1)" }}>
              <GameBoy />
            </div>
          ) : view.kind === "holo" ? (
            // the plain player: nothing tinted or laid over it
            <iframe title="Video" src={embed(view.id, `autoplay=1&start=${view.start}&mute=${mute ? 1 : 0}`)} allow="autoplay; encrypted-media; fullscreen" allowFullScreen className="shadow-2xl" style={{ width: "min(80vw, 960px)", aspectRatio: "16 / 9", border: 0 }} />
          ) : view.kind === "cube" ? (
            <RubiksCube onTurn={() => audio.current?.cube()} />
          ) : view.kind === "note" ? (
            <div className="whitespace-pre-line text-center flex items-center justify-center p-8 shadow-2xl" style={{ background: view.color, color: "#14204a", width: "min(80vw, 420px)", aspectRatio: "1", fontFamily: "'Bradley Hand', 'Noteworthy', cursive", fontWeight: 700, fontSize: 30, rotate: "-2deg" }}>
              {view.text}
            </div>
          ) : (
            <img src={`/room/view/${view.img}.jpg`} alt={view.kind} className="shadow-2xl" style={{ maxWidth: "80vw", maxHeight: "82vh", ...(view.kind === "polaroid" ? { background: "#f4f0e6", padding: "16px 16px 56px" } : {}) }} />
          )}
          <button autoFocus className="absolute top-4 right-4 text-amber-100/80 text-sm border border-amber-100/30 px-3 py-1 hover:bg-amber-100/10" onClick={() => setView(null)}>
            close (esc)
          </button>
        </div>
      )}
      {/* under the buttons that follow, so skipping never has to wait */}
      <div aria-hidden={ready} className="absolute inset-0 flex items-center justify-center bg-black text-sm text-amber-100/60 pointer-events-none" style={{ opacity: ready ? 0 : 1, transition: "opacity 0.5s ease-out" }}>
        loading the room…
      </div>
      <button
        className="absolute top-4 right-4 text-amber-100/70 text-sm border border-amber-100/30 px-3 py-1 hover:bg-amber-100/10"
        onClick={onEnter}
      >
        skip intro
      </button>
    </div>
  );
}
