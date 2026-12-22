import assert from "node:assert/strict";
import { DIGITS, clockDigits } from "./sevenSeg.js";

assert.equal(clockDigits(new Date(2026, 0, 1, 13, 6)), " 106");
assert.equal(clockDigits(new Date(2026, 0, 1, 0, 0)), "1200");
assert.equal(clockDigits(new Date(2026, 0, 1, 23, 59)), "1159");
assert.equal(new Set(DIGITS.map((d) => [...d].sort().join(""))).size, 10);
console.log("sevenSeg ok");
