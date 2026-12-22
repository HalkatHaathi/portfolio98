import { useRef, useState } from "react";

const MAX = 3; // loudest the radio goes
const SWEEP = 270; // degrees a knob turns from end to end
const DRAG_PX = 150; // hold the knob and slide this far to go from silent to full

const wood = "linear-gradient(rgba(255,200,140,0.08), rgba(0,0,0,0.35)), url(/room/wood.svg) center / cover";

// a ridged bakelite collar around a brushed metal cap; only the collar and the pointer turn, the light stays put
function Knob({ angle, ...props }) {
  return (
    <div {...props} className="relative h-12 w-12 cursor-pointer select-none rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-200" style={{ boxShadow: "0 5px 7px rgba(0,0,0,0.7), 0 0 0 3px rgba(0,0,0,0.35)", touchAction: "none" }}>
      <span className="pointer-events-none absolute inset-0 rounded-full" style={{ background: "repeating-conic-gradient(#3b332c 0 6deg, #0f0c0a 6deg 12deg)", rotate: `${angle}deg` }} />
      <span className="pointer-events-none absolute inset-[5px] rounded-full" style={{ background: "conic-gradient(from 20deg, #d9d2c3, #8d8576, #f2ede0, #7d7567, #c9c1b0, #8d8576, #d9d2c3)", boxShadow: "inset 0 2px 2px rgba(255,255,255,0.6), inset 0 -3px 4px rgba(0,0,0,0.45), 0 2px 3px rgba(0,0,0,0.6)" }} />
      <span className="pointer-events-none absolute inset-0" style={{ rotate: `${angle}deg` }}>
        <span className="absolute left-1/2 top-[8px] h-3 w-[3px] -translate-x-1/2 rounded-full bg-red-800" />
      </span>
    </div>
  );
}

export default function RadioSet({ station, volume, onVolume, onNext, onToggle }) {
  const drag = useRef(null);
  const [turns, setTurns] = useState(0); // the tuning knob clicks round a notch for every station
  const set = (v) => onVolume(Math.min(MAX, Math.max(0, Math.round(v * 100) / 100)));
  const tune = () => { setTurns((t) => t + 1); onNext(); };

  const power = (
    <button
      aria-pressed={Boolean(station)}
      aria-label={station ? "Turn the radio off" : "Turn the radio on"}
      className="rounded-sm px-3 py-1 text-xs text-stone-900 active:translate-y-[2px]"
      style={{ background: "linear-gradient(#efe6d0, #b9ac8c)", boxShadow: "0 3px 0 #5c5138, 0 5px 6px rgba(0,0,0,0.6)" }}
      onClick={onToggle}
    >
      {station ? "radio on" : "radio off"}
    </button>
  );

  return (
    <div data-radio className="absolute bottom-4 left-4 flex flex-col gap-2 rounded-xl p-2.5" style={{ background: wood, boxShadow: "inset 0 1px 0 rgba(255,220,170,0.35), inset 0 -3px 6px rgba(0,0,0,0.5), 0 8px 18px rgba(0,0,0,0.65)" }}>
      {station && (
        <>
          <div role="status" className="w-52 truncate rounded px-2 py-1 text-center text-sm text-amber-950" style={{ background: "linear-gradient(#ffe2a0, #e9b457)", boxShadow: "inset 0 2px 6px rgba(90,45,0,0.6), 0 0 10px rgba(255,200,100,0.35)" }}>♪ {station}</div>
          <div className="flex justify-around py-1 text-center text-[10px] uppercase tracking-widest text-amber-100/80" style={{ textShadow: "0 1px 2px #000" }}>
            <div className="flex flex-col items-center gap-1.5">
              <Knob
                angle={(volume / MAX - 0.5) * SWEEP}
                role="slider"
                tabIndex={0}
                aria-label="Radio volume"
                aria-valuemin={0}
                aria-valuemax={MAX}
                aria-valuenow={volume}
                title="Hold and slide up or down, or scroll"
                onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); drag.current = { y: e.clientY, value: volume }; }}
                onPointerMove={(e) => drag.current && set(drag.current.value + ((drag.current.y - e.clientY) / DRAG_PX) * MAX)}
                onPointerUp={() => (drag.current = null)}
                onPointerCancel={() => (drag.current = null)}
                onWheel={(e) => set(volume - e.deltaY * 0.002)} // by distance: a trackpad sends a stream of small ones
                onKeyDown={(e) => {
                  const step = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key];
                  if (step) { e.preventDefault(); set(volume + step * 0.2); }
                }}
              />
              volume
            </div>
            <div className="flex flex-col items-center gap-1.5">
              <Knob
                angle={turns * 45}
                role="button"
                tabIndex={0}
                aria-label="Next radio station"
                onClick={tune}
                onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), tune())}
              />
              next
            </div>
          </div>
        </>
      )}
      <div className="flex justify-center">{power}</div>
    </div>
  );
}
