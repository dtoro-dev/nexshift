import { createRoot } from "react-dom/client";
import { useEffect, useRef, useState } from "react";
import { VERSION } from "@nexshift/game-config";
import { endpoint, join, type GameRoom } from "./network.ts";
import { mountGame } from "./game.ts";
import "./style.css";

type PlayerRow = { id: string; alias: string; x: number; y: number; z: number; slot: number };
function App() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const active = useRef<GameRoom | null>(null);
  const [alias, setAlias] = useState("Invitado");
  const [room, setRoom] = useState<GameRoom | null>(null);
  const [status, setStatus] = useState("Desconectado");
  const [busy, setBusy] = useState(false);
  const [rows, setRows] = useState<PlayerRow[]>([]);
  useEffect(() => {
    if (!room || !canvas.current) return;
    let dispose: (() => void) | undefined;
    let mounted = true;
    const update = () => {
      if (!mounted) return;
      const next: PlayerRow[] = [];
      room.state?.players?.forEach((p, id) => next.push({ id, alias: p.alias, x: p.x, y: p.y, z: p.z, slot: p.slot }));
      setRows(next);
    };
    room.onStateChange(update);
    update();
    try { dispose = mountGame(canvas.current, room); }
    catch (error) {
      setStatus("Error WebGL: " + String(error));
      active.current = null; setRoom(null); void room.leave().catch(() => {});
    }
    return () => { mounted = false; dispose?.(); };
  }, [room]);
  const connect = async () => {
    if (busy || active.current) return;
    setBusy(true); setStatus("Conectando…");
    try {
      const r = await join(alias);
      active.current = r;
      r.onLeave(() => {
        if (active.current !== r) return;
        active.current = null; setRoom(null); setRows([]); setStatus("Conexión finalizada");
      });
      r.onError((code, message) => { if (active.current === r) setStatus("Error " + code + ": " + message); });
      setRoom(r); setStatus("Conectado");
    } catch (error) { setStatus("No se pudo conectar: " + String(error)); }
    finally { setBusy(false); }
  };
  const disconnect = async () => {
    const r = active.current;
    active.current = null; setRoom(null); setRows([]); setStatus("Desconectado");
    if (r) { try { await r.leave(); } catch { setStatus("Conexión cerrada localmente"); } }
  };
  return <main>
    <header><div><small>MOVE BEYOND LIMITS</small><h1>NEX<span>SHIFT</span></h1></div>
      <div className="version">{VERSION}<small>FOUNDATIONS / DEV</small></div></header>
    <section className="panel">
      {!room ? <form onSubmit={e => { e.preventDefault(); void connect(); }}>
        <label>Alias temporal<input value={alias} maxLength={20} onChange={e => setAlias(e.target.value)} /></label>
        <button disabled={busy} type="submit">{busy ? "Conectando…" : "Conectar a la arena"}</button>
      </form> : <div className="toolbar"><strong>Sala {room.roomId}</strong><button onClick={() => void disconnect()}>Desconectar</button></div>}
      <p role="status">{status}</p><small>Servidor: {endpoint}</small>
    </section>
    {room && <><section className="arena"><canvas ref={canvas} tabIndex={0} aria-label="Arena tridimensional" />
      <div className="hint">WASD · ESPACIO saltar · arrastrar mouse para cámara · rueda zoom</div></section>
      <section className="panel"><h2>Jugadores conectados: <span data-testid="player-count">{rows.length}</span></h2>
        <div className="players">{rows.map(p => <div className="player" key={p.id} data-testid="player" data-session={p.id}
          data-x={p.x} data-y={p.y} data-z={p.z} data-own={p.id === room.sessionId ? "true" : "false"}>
          <strong>{p.alias}{p.id === room.sessionId ? " (tú)" : ""}</strong>
          <small>#{p.slot + 1} · {p.x.toFixed(2)}, {p.y.toFixed(2)}, {p.z.toFixed(2)}</small></div>)}</div>
      </section></>}
    {!room && <section className="intro"><small>01 / FOUNDATIONS</small><h2>El movimiento comienza aquí.</h2><p>Dos navegadores. Un servidor. Una arena de prueba compartida.</p><p>Sin armas, cuentas ni modo competitivo en este incremento.</p></section>}
  </main>;
}
createRoot(document.getElementById("root")!).render(<App />);
