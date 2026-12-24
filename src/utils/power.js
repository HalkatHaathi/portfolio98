// The desk's mains: UPS -> computer and monitor. `booted` is when the computer last started (performance.now()).
export const BOOT_MS = 6500; // BIOS, the XP boot bar, then "welcome"
export const SHUT_MS = 3600; // a proper shutdown; a restart skips the last screen
const RESTART_MS = 2400;
export const POWERED = { ups: true, pc: true, mon: true, booted: -Infinity, closed: -Infinity };

export function press(s, what, now) {
  if (what === "ups") return s.ups ? { ...s, ups: false, pc: false } : { ...s, ups: true, pc: true, booted: now };
  if (what === "mon") return { ...s, mon: !s.mon };
  if (!s.ups || (what === "restart" && !s.pc)) return s; // no mains, or nothing running to restart
  if (what === "restart") return { ...s, closed: now, booted: now + RESTART_MS }; // Windows closes first, then boots
  if (!s.pc) return { ...s, pc: true, booted: now };
  // only a running Windows says goodbye: during the BIOS or boot bar the button just cuts it
  return { ...s, pc: false, closed: now - s.booted < BOOT_MS ? -Infinity : now };
}

export function showing(s, now) {
  if (!s.ups || !s.mon) return "dark";
  if (!s.pc) return now - s.closed < SHUT_MS ? "shutdown" : "nosignal";
  if (now < s.booted) return "shutdown"; // on the way to a restart
  return now - s.booted < BOOT_MS ? "boot" : "desktop";
}

const BIOS_MS = 2200;
const WELCOME_AT = 5200;
const BIOS = ["Award Modular BIOS v4.51PG", "PENTIUM II 266 MHz", "Memory Test : 65536K OK", "Detecting IDE Primary ... OK", "Detecting CD-ROM ... OK", "Verifying DMI Pool Data ....", "Boot from C:"];

function text(g, string, x, y, size, color, style = "bold", family = "Tahoma, Verdana, sans-serif") {
  g.fillStyle = color;
  g.font = `${style} ${size}px ${family}`;
  g.fillText(string, x, y);
}

// the desktop's own Start-button flag, kept blocky when enlarged
function drawLogo(g, logo, x, y, size) {
  if (!logo?.naturalWidth) return;
  g.imageSmoothingEnabled = false;
  g.drawImage(logo, x - size / 2, y - size / 2, size, size);
  g.imageSmoothingEnabled = true;
}

// XP's blue screen between bands, used for "welcome" and for shutting down
function blueScreen(g, { x, y, w, h }) {
  g.fillStyle = "#5a7edc";
  g.fillRect(x, y, w, h);
  g.fillStyle = "#00309c";
  g.fillRect(x, y, w, h * 0.14);
  g.fillRect(x, y + h * 0.84, w, h * 0.16);
  [[0.14, "#cfdcff"], [0.838, "#f7a23b"]].forEach(([at, color]) => {
    const line = g.createLinearGradient(x, 0, x + w, 0);
    line.addColorStop(0, "rgba(90,126,220,0)");
    line.addColorStop(0.45, color);
    line.addColorStop(1, "rgba(90,126,220,0)");
    g.fillStyle = line;
    g.fillRect(x, y + h * at, w, h * 0.012);
  });
}

function drawBoot(g, box, boot, logo) {
  const { x, y, w, h } = box;
  if (boot >= WELCOME_AT) {
    blueScreen(g, box);
    g.textAlign = "right";
    text(g, "welcome", x + w * 0.68, y + h * 0.54, h * 0.095, "#fff", "italic bold");
    return;
  }
  g.fillStyle = "#000";
  g.fillRect(x, y, w, h);
  if (boot < BIOS_MS) {
    BIOS.slice(0, Math.floor(boot / 260) + 1).forEach((line, i) => text(g, line, x + w * 0.05, y + h * (0.12 + i * 0.075), h * 0.042, "#c8c8c8", "normal", "monospace"));
    if (Math.floor(boot / 250) % 2) text(g, "_", x + w * 0.05, y + h * 0.7, h * 0.042, "#c8c8c8", "normal", "monospace");
    text(g, "Press DEL to enter SETUP", x + w * 0.05, y + h * 0.9, h * 0.038, "#c8c8c8", "normal", "monospace");
    return;
  }
  drawLogo(g, logo, x + w / 2, y + h * 0.3, h * 0.2);
  g.textAlign = "center";
  text(g, "Microsoft Windows", x + w / 2, y + h * 0.53, h * 0.07, "#fff");
  // the three blue blocks chasing across their slot
  const [bx, by, bw, bh] = [x + w * 0.33, y + h * 0.69, w * 0.34, h * 0.06];
  g.strokeStyle = "#8a8a8a";
  g.lineWidth = 1.2;
  g.strokeRect(bx, by, bw, bh);
  g.save();
  g.beginPath();
  g.rect(bx + 1, by + 1, bw - 2, bh - 2);
  g.clip();
  const block = bw * 0.07;
  const head = bx - block * 3.6 + (((boot - BIOS_MS) % 1300) / 1300) * (bw + block * 3.6);
  g.fillStyle = "#3f6df0";
  for (let i = 0; i < 3; i++) g.fillRect(head + i * block * 1.2, by + 1.5, block, bh - 3);
  g.restore();
}

function drawShutdown(g, box, since, restarting, logo) {
  const { x, y, w, h } = box;
  g.textAlign = "center";
  if (!restarting && since >= RESTART_MS) {
    g.fillStyle = "#000";
    g.fillRect(x, y, w, h);
    ["It is now safe to turn off", "your computer."].forEach((line, i) => text(g, line, x + w / 2, y + h * (0.48 + i * 0.08), h * 0.052, "#f89a1c"));
    return;
  }
  blueScreen(g, box);
  drawLogo(g, logo, x + w / 2, y + h * 0.4, h * 0.16);
  const line = since < 900 ? "Saving your settings..." : restarting ? "Windows is restarting..." : "Windows is shutting down...";
  text(g, line, x + w / 2, y + h * 0.63, h * 0.048, "#fff", "normal");
}

// what the old tube does over the rendered screen: Windows going down and coming up, collapse to a line and a dot, warm back up
export function drawScreen(g, box, view, since, s, now, logo) {
  const { x, y, w, h } = box;
  const lit = view === "boot" || view === "desktop" || view === "shutdown";
  if (view === "boot") drawBoot(g, box, now - s.booted, logo);
  if (view === "shutdown") drawShutdown(g, box, now - s.closed, s.pc, logo);
  g.textAlign = "left";
  if (!lit) {
    g.fillStyle = "#050606";
    g.fillRect(x, y, w, h);
    if (since < 600) {
      // the picture folds into a bright line, then a dot, then nothing
      const [bw, bh] = since < 200 ? [w, h * (1 - since / 200) + 3] : [w * Math.max(1 - (since - 200) / 250, 0.04), 3];
      g.fillStyle = `rgba(235,248,255,${1 - Math.max(since - 350, 0) / 250})`;
      g.fillRect(x + (w - bw) / 2, y + (h - bh) / 2, bw, bh);
    } else if (view === "nosignal") {
      g.fillStyle = "#4a7fd0";
      g.font = `${h * 0.05}px monospace`;
      g.textAlign = "center";
      g.fillText("NO SIGNAL", x + w / 2, y + h / 2);
      g.textAlign = "left";
    }
  } else if (since < 700) {
    g.fillStyle = `rgba(0,0,0,${1 - since / 700})`; // warming up
    g.fillRect(x, y, w, h);
  }
}
