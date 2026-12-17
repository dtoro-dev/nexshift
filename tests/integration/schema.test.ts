import test from "node:test";
import assert from "node:assert/strict";
import { PlayerState, WorldState } from "../../packages/protocol/src/index.ts";

test("shared schema loads in tsx and tracks assigned player fields", () => {
  const world = new WorldState();
  const player = new PlayerState();
  assert.equal(player.alias, "");
  assert.equal(player.x, 0);
  player.alias = "Rawder";
  player.slot = 1;
  player.x = 4;
  player.y = 2;
  player.z = -1;
  world.players.set("session", player);
  assert.equal(world.players.size, 1);
  assert.deepEqual(world.toJSON(), {
    players: { session: { alias: "Rawder", slot: 1, x: 4, y: 2, z: -1 } },
  });
  world.players.delete("session");
  assert.equal(world.players.size, 0);
});
