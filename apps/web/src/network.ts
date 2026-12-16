import { Client } from "@colyseus/sdk";
import type { WorldState } from "@nexshift/protocol";
import { ROOM } from "@nexshift/game-config";
export const endpoint = import.meta.env.VITE_GAME_SERVER_URL ||
  (location.protocol === "https:" ? "wss://" : "ws://") + location.hostname + ":2567";
export const join = (alias: string) => new Client(endpoint).joinOrCreate<WorldState>(ROOM, { alias });
export type GameRoom = Awaited<ReturnType<typeof join>>;
