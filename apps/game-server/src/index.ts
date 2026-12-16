import { Server } from "@colyseus/core";
import { WebSocketTransport } from "@colyseus/ws-transport";
import { ROOM, VERSION } from "@nexshift/game-config";
import { FoundationRoom } from "./FoundationRoom.ts";

const port = Number(process.env.PORT ?? 2567);
const host = process.env.HOST ?? "127.0.0.1";
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("Invalid PORT");
const server = new Server({ transport: new WebSocketTransport({ maxPayload: 4096 }) });
server.define(ROOM, FoundationRoom);
await server.listen(port, host);
console.log("NexShift " + VERSION + " — " + host + ":" + port);
