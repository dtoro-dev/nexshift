import { Engine, Scene, ArcRotateCamera, Vector3, Color3, Color4,
  HemisphericLight, MeshBuilder, StandardMaterial, type Mesh } from "@babylonjs/core";
import { RULES } from "@nexshift/game-config";
import type { GameRoom } from "./network.ts";

export function mountGame(canvas: HTMLCanvasElement, room: GameRoom) {
  const engine = new Engine(canvas, true);
  const scene = new Scene(engine);
  scene.clearColor = new Color4(0.035, 0.055, 0.09, 1);
  const light = new HemisphericLight("sky", new Vector3(0.2, 1, 0.3), scene);
  light.intensity = 0.9;
  const camera = new ArcRotateCamera("third-person", -Math.PI / 2, 1.12, 7, new Vector3(0, 1, 0), scene);
  camera.lowerBetaLimit = 0.35; camera.upperBetaLimit = 1.45;
  camera.lowerRadiusLimit = 4; camera.upperRadiusLimit = 10;
  camera.panningSensibility = 0;
  camera.attachControl(canvas, true);
  camera.inputs.removeByType("ArcRotateCameraKeyboardMoveInput");
  // Babylon handles the wheel for camera zoom; suppress only the canvas default scroll.
  const preventCanvasScroll = (event: WheelEvent) => event.preventDefault();
  canvas.addEventListener("wheel", preventCanvasScroll, { passive: false });
  const mat = (name: string, color: string) => {
    const m = new StandardMaterial(name, scene);
    m.diffuseColor = Color3.FromHexString(color);
    return m;
  };
  const floorMat = mat("floor", "#293B52");
  const wallMat = mat("boundary", "#536C80");
  const lineMat = mat("lines", "#557A90");
  const floor = MeshBuilder.CreateGround("floor", { width: RULES.halfWidth * 2, height: RULES.halfDepth * 2 }, scene);
  floor.material = floorMat;
  for (const side of [-1, 1]) {
    const w = MeshBuilder.CreateBox("x-wall", { width: 0.25, height: 1, depth: RULES.halfDepth * 2 }, scene);
    w.position.set(side * (RULES.halfWidth + 0.125), 0.5, 0); w.material = wallMat;
    const z = MeshBuilder.CreateBox("z-wall", { width: RULES.halfWidth * 2, height: 1, depth: 0.25 }, scene);
    z.position.set(0, 0.5, side * (RULES.halfDepth + 0.125)); z.material = wallMat;
  }
  for (let x = -RULES.halfWidth + 2; x < RULES.halfWidth; x += 2) {
    const line = MeshBuilder.CreateBox("grid", { width: 0.025, height: 0.01, depth: RULES.halfDepth * 2 }, scene);
    line.position.set(x, 0.005, 0); line.material = lineMat;
  }
  for (let z = -RULES.halfDepth + 2; z < RULES.halfDepth; z += 2) {
    const line = MeshBuilder.CreateBox("grid", { width: RULES.halfWidth * 2, height: 0.01, depth: 0.025 }, scene);
    line.position.set(0, 0.005, z); line.material = lineMat;
  }
  const colors = ["#49CCFF", "#FF6688", "#A0E65A", "#F4BC55", "#B892FF", "#65E6CB"];
  const avatars = new Map<string, { mesh: Mesh; target: Vector3 }>();
  const keys = new Set<string>();
  let seq = 0;
  let jump = false;
  let disposed = false;
  const controls = new Set(["KeyW", "KeyA", "KeyS", "KeyD", "Space"]);
  const onDown = (e: KeyboardEvent) => {
    if (document.activeElement !== canvas || !controls.has(e.code)) return;
    e.preventDefault();
    if (e.code === "Space" && !e.repeat && !keys.has(e.code)) jump = true;
    keys.add(e.code);
  };
  const onUp = (e: KeyboardEvent) => { if (keys.delete(e.code)) e.preventDefault(); };
  const send = (neutral = false) => {
    if (disposed) return;
    const forward = camera.target.subtract(camera.position);
    forward.y = 0; forward.normalize();
    const right = Vector3.Cross(Vector3.Up(), forward);
    const v = forward.scale(Number(keys.has("KeyW")) - Number(keys.has("KeyS")))
      .add(right.scale(Number(keys.has("KeyD")) - Number(keys.has("KeyA"))));
    if (v.lengthSquared() > 1) v.normalize();
    try {
      room.send("input", { seq: seq++, x: neutral ? 0 : Math.max(-1, Math.min(1, v.x)),
        z: neutral ? 0 : Math.max(-1, Math.min(1, v.z)), jump: !neutral && jump });
    } catch { /* Server input timeout stops stale movement. */ }
    jump = false;
  };
  const clear = () => { keys.clear(); jump = false; send(true); };
  const visibility = () => { if (document.hidden) clear(); };
  const sync = () => {
    const seen = new Set<string>();
    room.state?.players?.forEach((p, id) => {
      seen.add(id);
      const pos = new Vector3(p.x, p.y + 0.9, p.z);
      let avatar = avatars.get(id);
      if (!avatar) {
        const mesh = MeshBuilder.CreateCapsule("player-" + id, { radius: RULES.radius, height: 1.8 }, scene);
        const m = mat("player-" + id, colors[p.slot % colors.length]);
        if (id === room.sessionId) m.emissiveColor = new Color3(0.06, 0.16, 0.2);
        mesh.material = m; mesh.position.copyFrom(pos);
        avatar = { mesh, target: pos }; avatars.set(id, avatar);
      }
      avatar.target.copyFrom(pos);
    });
    for (const [id, avatar] of avatars) if (!seen.has(id)) {
      avatar.mesh.material?.dispose(); avatar.mesh.dispose(); avatars.delete(id);
    }
  };
  window.addEventListener("keydown", onDown);
  window.addEventListener("keyup", onUp);
  window.addEventListener("blur", clear);
  canvas.addEventListener("blur", clear);
  document.addEventListener("visibilitychange", visibility);
  const resize = () => engine.resize();
  window.addEventListener("resize", resize);
  const timer = window.setInterval(() => send(), 1000 / RULES.inputHz);
  engine.runRenderLoop(() => {
    sync();
    const factor = 1 - Math.exp(-engine.getDeltaTime() / 75);
    for (const avatar of avatars.values()) Vector3.LerpToRef(avatar.mesh.position, avatar.target, factor, avatar.mesh.position);
    const own = avatars.get(room.sessionId);
    if (own) camera.target.copyFrom(own.mesh.position);
    scene.render();
    // Read-only visual diagnostic for regression tests; never part of network state.
    const radius = camera.radius.toFixed(3);
    if (canvas.dataset.cameraRadius !== radius) canvas.dataset.cameraRadius = radius;
  });
  canvas.focus();
  return () => {
    if (disposed) return;
    clear(); disposed = true; window.clearInterval(timer);
    window.removeEventListener("keydown", onDown); window.removeEventListener("keyup", onUp);
    window.removeEventListener("blur", clear); canvas.removeEventListener("blur", clear);
    document.removeEventListener("visibilitychange", visibility);
    window.removeEventListener("resize", resize);
    canvas.removeEventListener("wheel", preventCanvasScroll);
    delete canvas.dataset.cameraRadius;
    engine.stopRenderLoop(); scene.dispose(); engine.dispose();
  };
}
