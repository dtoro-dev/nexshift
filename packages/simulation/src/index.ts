import { RULES } from "../../game-config/src/index.ts";
import type { Input, Motion } from "../../shared/src/index.ts";

export function parseInput(value: unknown): Input | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const v = value as Record<string, unknown>;
  if (Object.keys(v).length !== 4 ||
      typeof v.seq !== "number" || !Number.isSafeInteger(v.seq) || v.seq < 0 ||
      typeof v.x !== "number" || !Number.isFinite(v.x) || Math.abs(v.x) > 1 ||
      typeof v.z !== "number" || !Number.isFinite(v.z) || Math.abs(v.z) > 1 ||
      typeof v.jump !== "boolean") return null;
  return { seq: v.seq, x: v.x, z: v.z, jump: v.jump };
}

export function spawn(slot: number): Motion {
  return { x: (slot % 4 - 1.5) * 3, z: (Math.floor(slot / 4) - 1) * 4,
    y: 0, vy: 0, grounded: true };
}

export function step(p: Motion, input: Pick<Input, "x" | "z" | "jump">): Motion {
  const dt = 1 / RULES.tickHz;
  const magnitude = Math.max(1, Math.hypot(input.x, input.z));
  const clamp = (n: number, limit: number) => Math.max(-limit, Math.min(limit, n));
  const x = clamp(p.x + input.x / magnitude * RULES.speed * dt, RULES.halfWidth - RULES.radius);
  const z = clamp(p.z + input.z / magnitude * RULES.speed * dt, RULES.halfDepth - RULES.radius);
  let vy = p.grounded && input.jump ? RULES.jumpSpeed : p.vy;
  vy -= RULES.gravity * dt;
  let y = p.y + vy * dt;
  const grounded = y <= 0;
  if (grounded) { y = 0; vy = 0; }
  return { x, y, z, vy, grounded };
}

export function acceptsSequence(previous: number, next: number): boolean {
  return next > previous;
}

export function safeAlias(value: unknown): string {
  return typeof value === "string" && /^[\p{L}\p{N}_ -]{1,20}$/u.test(value.trim())
    ? value.trim() : "Invitado";
}
