import assert from "node:assert";
import { daylight } from "./daylight.js";

assert.deepStrictEqual(daylight(0), { night: 1, day: 0 });
assert.deepStrictEqual(daylight(12), { night: 0, day: 1 });
assert.deepStrictEqual(daylight(17.75), { night: 0, day: 0 }); // golden hour
assert.deepStrictEqual(daylight(22), { night: 1, day: 0 });
for (let h = 0; h < 24; h += 0.01) {
  const a = daylight(h), b = daylight(h + 0.01);
  assert(Math.abs(a.night - b.night) < 0.02 && Math.abs(a.day - b.day) < 0.02, `jump at ${h}`);
}
console.log("daylight ok");
