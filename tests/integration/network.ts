import assert from "node:assert/strict";
import { Client } from "@colyseus/sdk";
import type { WorldState } from "../../packages/protocol/src/index.ts";
const url = process.env.TEST_GAME_URL ?? "ws://127.0.0.1:2567";
const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
async function until(fn: () => boolean, label: string) {
  const deadline = Date.now() + 8000;
  while (!fn()) { if (Date.now() > deadline) throw new Error("Timeout: " + label); await sleep(25); }
}
const a = await new Client(url).joinOrCreate<WorldState>("foundations", {alias:"QA Alpha"});
try {
  const b = await new Client(url).joinById<WorldState>(a.roomId, {alias:"QA Omega"});
  try {
    await until(() => a.state?.players?.size === 2 && b.state?.players?.size === 2, "two sessions");
    assert.notEqual(a.sessionId,b.sessionId);
    const initial = b.state.players.get(a.sessionId)!.x;
    for (let seq = 0; seq < 15; seq++) { a.send("input",{seq,x:1,z:0,jump:false}); await sleep(35); }
    await until(() => b.state.players.get(a.sessionId)!.x > initial + 0.5,"remote movement");
    a.send("input",{seq:15,x:0,z:0,jump:true});
    await until(() => b.state.players.get(a.sessionId)!.y > 0.1,"remote jump");
    await until(() => b.state.players.get(a.sessionId)!.y === 0,"landing");
    const stopped = b.state.players.get(a.sessionId)!.x;
    a.send("input",{seq:16,x:999,z:0,jump:false});
    a.send("input",{seq:17,x:0,z:0,jump:false,y:999});
    await sleep(350);
    assert.ok(Math.abs(b.state.players.get(a.sessionId)!.x - stopped) < 0.01);
    assert.equal(b.state.players.get(a.sessionId)!.y,0);
    console.log("PASS: two sessions, remote movement/jump, rejected forged input");
  } finally { await b.leave(); }
  await until(() => a.state.players.size === 1,"leave cleanup");
  console.log("PASS: disconnect cleanup");
} finally { await a.leave(); }
