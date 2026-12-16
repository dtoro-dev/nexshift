import test from "node:test";
import assert from "node:assert/strict";
import { RULES } from "../../packages/game-config/src/index.ts";
import { acceptsSequence, parseInput, safeAlias, spawn, step } from "../../packages/simulation/src/index.ts";
const idle = { x: 0, z: 0, jump: false };
test("valid input accepted", () => assert.deepEqual(parseInput({ ...idle, seq: 0 }), { ...idle, seq: 0 }));
test("malformed and forged position rejected", () => {
  for (const value of [null, [], {}, {...idle, seq: 0, x: NaN}, {...idle, seq: 0, z: 2},
    {...idle, seq: -1}, {...idle, seq: 0.5}, {...idle, seq: 0, jump: 1}, {...idle, seq: 0, y: 100}])
    assert.equal(parseInput(value), null);
});
test("sequence must increase", () => {
  assert.equal(acceptsSequence(5, 5), false); assert.equal(acceptsSequence(5, 4), false);
  assert.equal(acceptsSequence(5, 6), true);
});
test("cardinal movement speed", () => {
  let p = { x: 0, y: 0, z: 0, vy: 0, grounded: true };
  for (let i = 0; i < RULES.tickHz; i++) p = step(p, {...idle, x: 1});
  assert.ok(Math.abs(p.x - RULES.speed) < 1e-8);
});
test("diagonal movement normalized", () => {
  let p = spawn(5); const start = {...p};
  for (let i = 0; i < RULES.tickHz; i++) p = step(p, {...idle, x: 1, z: 1});
  assert.ok(Math.abs(Math.hypot(p.x-start.x,p.z-start.z) - RULES.speed) < 1e-8);
});
test("arena bounds", () => {
  let p = spawn(0);
  for (let i = 0; i < 1000; i++) p = step(p, {...idle, x: 1, z: -1});
  assert.equal(p.x, RULES.halfWidth-RULES.radius);
  assert.equal(p.z, -RULES.halfDepth+RULES.radius);
});
test("jump rises, cannot double-jump, lands", () => {
  let p = step(spawn(0), {...idle, jump: true});
  assert.ok(p.y > 0 && !p.grounded);
  const v = p.vy; p = step(p, {...idle, jump: true}); assert.ok(p.vy < v);
  for (let i = 0; i < 120; i++) p = step(p, idle);
  assert.equal(p.y, 0); assert.equal(p.vy, 0); assert.equal(p.grounded, true);
});
test("unique spawn slots", () => {
  const slots = Array.from({length: RULES.maxPlayers}, (_, i) => spawn(i));
  assert.equal(new Set(slots.map(p => p.x + ":" + p.z)).size, RULES.maxPlayers);
});
test("aliases sanitized", () => {
  assert.equal(safeAlias("  Diego  "), "Diego");
  assert.equal(safeAlias("Álpha_1"), "Álpha_1");
  assert.equal(safeAlias("<script>"), "Invitado");
  assert.equal(safeAlias("x".repeat(21)), "Invitado");
});
