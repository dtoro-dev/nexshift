import { Schema, MapSchema, type } from "@colyseus/schema";

export const INPUT = "input";

// Explicit field registration avoids reliance on transpiler decorator semantics.
// Declare fields without emitting own properties that would shadow Schema accessors.
export class PlayerState extends Schema {
  declare alias: string;
  declare slot: number;
  declare x: number;
  declare y: number;
  declare z: number;

  constructor() {
    super();
    this.alias = "";
    this.slot = 0;
    this.x = 0;
    this.y = 0;
    this.z = 0;
  }
}
type("string")(PlayerState.prototype, "alias");
type("uint8")(PlayerState.prototype, "slot");
type("float32")(PlayerState.prototype, "x");
type("float32")(PlayerState.prototype, "y");
type("float32")(PlayerState.prototype, "z");

export class WorldState extends Schema {
  declare players: MapSchema<PlayerState>;
  constructor() {
    super();
    this.players = new MapSchema<PlayerState>();
  }
}
type({ map: PlayerState })(WorldState.prototype, "players");
