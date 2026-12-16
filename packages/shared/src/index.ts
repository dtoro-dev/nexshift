export interface Position {
  x: number;
  y: number;
  z: number;
}
export interface Motion extends Position {
  vy: number;
  grounded: boolean;
}
export interface Input {
  seq: number;
  x: number;
  z: number;
  jump: boolean;
}
