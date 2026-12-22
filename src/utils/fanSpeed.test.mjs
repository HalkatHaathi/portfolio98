import assert from "node:assert/strict";
import { FAN_RPS, stepFan, fanFrame } from "./fanSpeed.js";

const fan = { key: 3, rps: 0, turn: 0 };
for (let i = 0; i < 1200; i++) stepFan(fan, 1 / 120);
assert.ok(Math.abs(fan.rps - FAN_RPS[3]) < 0.01, "spins up");
assert.ok(fan.turn >= 0 && fan.turn < 1);
fan.key = 0;
for (let i = 0; i < 1200; i++) stepFan(fan, 1 / 120);
assert.equal(fan.rps, 0, "stops fully");
assert.equal(fanFrame(0, 24), 0);
assert.equal(fanFrame(1 / 3, 24), 0);
assert.equal(fanFrame(0.999999, 24), 23);
console.log("fanSpeed ok");
