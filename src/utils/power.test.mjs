import assert from "node:assert";
import { BOOT_MS, SHUT_MS, POWERED, press, showing } from "./power.js";

assert.strictEqual(showing(POWERED, 0), "desktop");
const off = press(POWERED, "pc", 0);
assert.strictEqual(showing(off, 0), "shutdown");
assert.strictEqual(showing(off, SHUT_MS), "nosignal");
assert.strictEqual(press(off, "restart", 0), off); // nothing running
const on = press(off, "pc", 100);
assert.strictEqual(showing(on, 100), "boot");
assert.strictEqual(showing(on, 100 + BOOT_MS), "desktop");
const again = press(POWERED, "restart", 50);
assert.strictEqual(showing(again, 60), "shutdown");
assert.strictEqual(showing(again, again.booted), "boot");
assert.strictEqual(showing(press(on, "pc", 200), 200), "nosignal"); // cut mid-boot: no goodbye
assert.strictEqual(showing(press(POWERED, "mon", 0), 0), "dark");
const cut = press(POWERED, "ups", 0);
assert.strictEqual(showing(cut, 0), "dark");
assert.strictEqual(press(cut, "pc", 0), cut); // no mains
assert.strictEqual(showing(press(cut, "ups", 9), 9), "boot");
console.log("power ok");
