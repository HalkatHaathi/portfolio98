// Outdoor light by the visitor's clock. night: 0..1, how much the window has stopped lighting the room.
// day: 0..1, blue daytime sky. Both 0 is golden hour, which is how the room was rendered.
const ramp = (h, from, to) => Math.min(Math.max((h - from) / (to - from), 0), 1);

export function daylight(hour) {
  const night = hour < 12 ? 1 - ramp(hour, 5.5, 6.5) : ramp(hour, 18, 19.25);
  const day = ramp(hour, 6.5, 8) * (1 - ramp(hour, 16, 17.5));
  return { night, day };
}
