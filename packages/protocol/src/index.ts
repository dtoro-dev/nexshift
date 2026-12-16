import { Schema, MapSchema, type } from "@colyseus/schema";

export const INPUT = "input";
export class PlayerState extends Schema {
  @type("string") alias = "";
  @type("uint8") slot = 0;
  @type("float32") x = 0;
  @type("float32") y = 0;
  @type("float32") z = 0;
}
export class WorldState extends Schema {
  @type({ map: PlayerState }) players = new MapSchema<PlayerState>();
}
