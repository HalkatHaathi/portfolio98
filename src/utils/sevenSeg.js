// Seven-segment digits for the room's alarm clock, drawn on a 200 x 80 display.
// Segments a..g: top, top right, bottom right, bottom, bottom left, top left, middle.
export const DIGITS = ["abcdef", "bc", "abged", "abgcd", "fgbc", "afgcd", "afgedc", "abc", "abcdefg", "abcdfg"];

// 12-hour "h:mm" padded to four places, e.g. 13:06 -> " 106"
export const clockDigits = (date) =>
  `${String(date.getHours() % 12 || 12).padStart(2, " ")}${String(date.getMinutes()).padStart(2, "0")}`;

const BARS = {
  a: [4, 0, 24, 6], b: [26, 4, 6, 24], c: [26, 34, 6, 24], d: [4, 56, 24, 6],
  e: [0, 34, 6, 24], f: [0, 4, 6, 24], g: [4, 28, 24, 6],
};
const COLUMNS = [16, 56, 112, 152];

export function drawClock(g, quad, date, lit) {
  const [tl, tr, , bl] = quad;
  g.save();
  g.setTransform((tr.x - tl.x) / 200, (tr.y - tl.y) / 200, (bl.x - tl.x) / 80, (bl.y - tl.y) / 80, tl.x, tl.y);
  if (lit) {
    g.fillStyle = "rgba(60,150,40,0.22)";
    g.fillRect(0, 0, 200, 80);
  }
  const on = lit ? "#c9ff5a" : "rgba(130,190,60,0.55)";
  const off = lit ? "rgba(150,230,80,0.16)" : "rgba(120,170,60,0.07)";
  const bar = ([x, y, w, h], ox, color) => {
    g.fillStyle = color;
    g.fillRect(ox + x, 9 + y, w, h);
  };
  clockDigits(date).split("").forEach((ch, i) => {
    Object.entries(BARS).forEach(([name, rect]) => {
      const active = ch !== " " && DIGITS[ch].includes(name);
      g.shadowBlur = active && lit ? 14 : 0;
      g.shadowColor = "#8dff2a";
      bar(rect, COLUMNS[i], active ? on : off);
    });
  });
  bar([0, 16, 6, 7], 97, on); // colon
  bar([0, 39, 6, 7], 97, on);
  g.restore();
}
