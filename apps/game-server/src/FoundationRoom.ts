import { Room, type Client } from "@colyseus/core";
import { RULES } from "@nexshift/game-config";
import { INPUT, PlayerState, WorldState } from "@nexshift/protocol";
import { acceptsSequence, parseInput, safeAlias, spawn, step } from "@nexshift/simulation";
import type { Input, Motion } from "@nexshift/shared";
import { performance } from "node:perf_hooks";

interface Session {
  slot: number;
  motion: Motion;
  input: Input;
  lastInput: number;
  windowStart: number;
  messages: number;
  pendingJump: boolean;
}
export class FoundationRoom extends Room<{ state: WorldState }> {
  state = new WorldState();
  maxClients = RULES.maxPlayers;
  patchRate = RULES.patchMs;
  private sessions = new Map<string, Session>();
  private accumulated = 0;

  onCreate() {
    this.onMessage(INPUT, (client, raw: unknown) => {
      const s = this.sessions.get(client.sessionId);
      if (!s) return;
      const now = performance.now();
      if (now - s.windowStart >= 1000) { s.windowStart = now; s.messages = 0; }
      if (++s.messages > RULES.maxMessagesPerSecond) return;
      const input = parseInput(raw);
      if (!input || !acceptsSequence(s.input.seq, input.seq)) return;
      s.pendingJump ||= input.jump;
      s.input = input;
      s.lastInput = now;
    });
    this.setSimulationInterval((elapsed) => {
      const tickMs = 1000 / RULES.tickHz;
      this.accumulated += Math.min(Math.max(elapsed, 0), 100);
      while (this.accumulated >= tickMs) {
        this.accumulated -= tickMs;
        this.tick();
      }
    }, 1000 / RULES.tickHz);
  }

  onJoin(client: Client, options: { alias?: unknown } | undefined) {
    const used = new Set(Array.from(this.sessions.values(), (s) => s.slot));
    const slot = Array.from({ length: RULES.maxPlayers }, (_, i) => i).find((i) => !used.has(i));
    if (slot === undefined) throw new Error("Room full");
    const motion = spawn(slot);
    const player = new PlayerState();
    player.slot = slot;
    player.alias = safeAlias(options?.alias);
    player.x = motion.x; player.y = motion.y; player.z = motion.z;
    this.state.players.set(client.sessionId, player);
    this.sessions.set(client.sessionId, { slot, motion, input: { seq: -1, x: 0, z: 0, jump: false },
      lastInput: -Infinity, windowStart: performance.now(), messages: 0, pendingJump: false });
  }

  private tick() {
    const now = performance.now();
    for (const [id, s] of this.sessions) {
      const p = this.state.players.get(id);
      if (!p) continue;
      const fresh = now - s.lastInput <= RULES.inputTimeoutMs;
      s.motion = step(s.motion, { x: fresh ? s.input.x : 0, z: fresh ? s.input.z : 0,
        jump: fresh && s.pendingJump });
      s.pendingJump = false;
      p.x = s.motion.x; p.y = s.motion.y; p.z = s.motion.z;
    }
  }

  onLeave(client: Client) {
    this.sessions.delete(client.sessionId);
    this.state.players.delete(client.sessionId);
  }
}
