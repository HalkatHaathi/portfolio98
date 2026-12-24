// The picture tube's glass: its bulging outline, and what a glossy curved screen throws back from the viewer's side.

// how far the corners are pulled in, as a share of the width
export const BOW = 0.018;

// outline of a tube filling a w x h opening: edges bowed out, corners pulled well in and rounded
export function tubePath(w, h) {
  const [b, r] = [w * BOW, w * 0.052];
  return `M ${r} ${b} Q ${w / 2} ${-b} ${w - r} ${b} Q ${w - b} ${b} ${w - b} ${r} Q ${w + b} ${h / 2} ${w - b} ${h - r} Q ${w - b} ${h - b} ${w - r} ${h - b} Q ${w / 2} ${h + b} ${r} ${h - b} Q ${b} ${h - b} ${b} ${h - r} Q ${-b} ${h / 2} ${b} ${r} Q ${b} ${b} ${r} ${b} Z`;
}

// a soft ellipse of light
function glow(g, x, y, rx, ry, rgb, alpha) {
  g.save();
  g.translate(x, y);
  g.scale(rx, ry);
  const fill = g.createRadialGradient(0, 0, 0, 0, 0, 1);
  fill.addColorStop(0, `rgba(${rgb},${alpha})`);
  fill.addColorStop(0.55, `rgba(${rgb},${alpha * 0.55})`);
  fill.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = fill;
  g.fillRect(-1, -1, 2, 2);
  g.restore();
}

// box is the whole opening in the bezel; off = dark screen, where glass mirrors far more; lean is the cursor, -1..1
export function drawGlass(g, { x, y, w, h }, { off, lamp, night = 0, lean = { x: 0, y: 0 } }) {
  const tube = new Path2D(tubePath(w, h));
  g.save();
  g.translate(x, y);
  // the black surround the bulging tube sits in: nothing of the flat picture may show around it
  const surround = new Path2D();
  surround.rect(0, 0, w, h);
  surround.addPath(tube);
  g.fillStyle = "#0c0b09";
  g.fill(surround, "evenodd");
  g.clip(tube);

  // the glass falls away at the edges
  g.save();
  g.translate(w / 2, h / 2);
  g.scale(w / 2, h / 2);
  const fall = g.createRadialGradient(0, 0, 0.62, 0, 0, 1.36);
  fall.addColorStop(0, "rgba(0,0,0,0)");
  fall.addColorStop(0.55, "rgba(0,0,0,0.3)");
  fall.addColorStop(1, "rgba(0,0,0,0.85)");
  g.fillStyle = fall;
  g.fillRect(-1, -1, 2, 2);
  g.restore();

  const k = (off ? 1 : 0.42) * (1 - 0.35 * night);
  const [sx, sy] = [-lean.x * w * 0.025, -lean.y * h * 0.025]; // reflections slide as the head moves
  // the viewer's side of the room, mirrored small by the convex glass: whoever is looking, and the desk in front
  glow(g, w * 0.53 + sx, h * 0.6 + sy, w * 0.11, h * 0.17, "190,170,150", 0.2 * k);
  glow(g, w * 0.53 + sx, h * 0.98 + sy, w * 0.3, h * 0.28, "175,150,130", 0.19 * k);
  glow(g, w * 0.5 + sx, h * 1.02 + sy, w * 0.62, h * 0.2, "170,105,55", 0.3 * k);
  if (lamp) {
    // the banker's lamp stands to the left
    glow(g, w * 0.13 + sx, h * 0.37 + sy, w * 0.16, h * 0.14, "255,190,110", 0.55 * k);
    glow(g, w * 0.12 + sx, h * 0.34 + sy, w * 0.045, h * 0.035, "255,240,205", 0.9 * k);
  }
  // a window behind the viewer, bent with the glass
  const pane = (l, r, top, bottom) => {
    g.beginPath();
    g.moveTo(w * l + sx, h * top + sy);
    g.quadraticCurveTo((w * (l + r)) / 2 + sx, h * (top - 0.035) + sy, w * r + sx, h * (top + 0.035) + sy);
    g.quadraticCurveTo(w * (r + 0.025) + sx, (h * (top + bottom)) / 2 + sy, w * r + sx, h * bottom + sy);
    g.quadraticCurveTo((w * (l + r)) / 2 + sx, h * (bottom - 0.03) + sy, w * l + sx, h * (bottom - 0.03) + sy);
    g.quadraticCurveTo(w * (l + 0.015) + sx, (h * (top + bottom)) / 2 + sy, w * l + sx, h * top + sy);
    const fill = g.createLinearGradient(0, h * top, 0, h * bottom);
    fill.addColorStop(0, `rgba(215,228,255,${0.2 * k})`);
    fill.addColorStop(1, `rgba(215,228,255,${0.05 * k})`);
    g.fillStyle = fill;
    g.fill();
  };
  pane(0.69, 0.775, 0.13, 0.42);
  pane(0.795, 0.875, 0.17, 0.44);
  // the long bright sweep along the top of the bulge
  g.beginPath();
  g.moveTo(w * 0.04, h * 0.34);
  g.bezierCurveTo(w * 0.07, h * 0.04, w * 0.45 + sx, h * 0.015, w * 0.94, h * 0.08);
  g.bezierCurveTo(w * 0.55 + sx, h * 0.09, w * 0.16, h * 0.11, w * 0.04, h * 0.34);
  const sweep = g.createLinearGradient(0, 0, 0, h * 0.34);
  sweep.addColorStop(0, `rgba(255,255,255,${0.34 * k})`);
  sweep.addColorStop(1, `rgba(255,255,255,0)`);
  g.fillStyle = sweep;
  g.fill();
  // and a thin lit rim where the curve turns away
  g.lineWidth = Math.max(w * 0.008, 1.2);
  const rim = g.createLinearGradient(0, 0, w, h);
  rim.addColorStop(0, `rgba(255,255,255,${0.3 * k + 0.05})`);
  rim.addColorStop(0.5, "rgba(255,255,255,0)");
  rim.addColorStop(1, `rgba(255,255,255,${0.16 * k + 0.03})`);
  g.strokeStyle = rim;
  g.stroke(tube);
  g.restore();
}
