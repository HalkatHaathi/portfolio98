import assert from "node:assert";
import { solvedCube, turn, isSolved, faceTurn, scramble, dragTurn } from "./cube.js";

const run = (c, moves) => moves.split(" ").reduce((a, m) => turn(a, faceTurn(m[0], m.length > 1)), c);
const look = (c) => JSON.stringify(c.map((q) => [q.id, q.p, q.stickers]));
const start = solvedCube();
assert(start.length === 26 && isSolved(start));
for (const f of "RLUDFB") {
  assert(!isSolved(run(start, f)));
  assert.strictEqual(look(run(start, `${f} ${f} ${f} ${f}`)), look(start));
  assert.strictEqual(look(run(start, `${f} ${f}'`)), look(start));
}
// R U R' U' has order 6 on a real cube
let c = start;
for (let i = 1; i <= 6; i += 1) {
  c = run(c, "R U R' U'");
  assert.strictEqual(isSolved(c), i === 6);
}
// R turns the front face upwards, U turns the front face to the left
const at = (cube, id) => cube.find((q) => q.id === id).p;
const corner = start.find((q) => String(q.p) === "1,1,1").id;
assert.deepStrictEqual(at(run(start, "R"), corner), [1, 1, -1]);
assert.deepStrictEqual(at(run(start, "U"), corner), [-1, 1, 1]);
const headOn = ([x, y]) => [x, -y];
// seen head on: dragging the front-right column up is R, dragging the top row left is U
assert.deepStrictEqual(dragTurn([1, 0, 1], [0, 0, 1], [0, -30], headOn), faceTurn("R"));
assert.deepStrictEqual(dragTurn([0, 1, 1], [0, 0, 1], [-30, 0], headOn), faceTurn("U"));
// held upside down the same upward swipe on that column turns the other way
assert.deepStrictEqual(dragTurn([1, 0, 1], [0, 0, 1], [0, -30], ([x, y]) => [-x, y]), faceTurn("R", true));
assert(!isSolved(scramble(start)));
console.log("cube ok");
