# QA — 0.1.0-dev.1
Estado inicial: candidato, no aprobado. El entorno de implementación carece de acceso directo a npm y GitHub por DNS; pnpm y Docker no disponibles. Se prepararon pruebas unitarias node:test, integración SDK contra servidor real y Playwright con dos contextos. Instalación, build, lint, integración y navegador pendientes. 
## Evidencia ejecutada
- Commit de implementación: `91ea3b20262c08523fc8766ae7af57a5923264a7`.
- Node.js 22.16.0: `node --experimental-strip-types --disable-warning=ExperimentalWarning --test tests/unit/*.test.ts`.
- 9 aprobadas, 0 fallidas, 0 omitidas. Archivos de simulación, configuración, tipos y pruebas contrastados mediante `git hash-object` con los blobs de GitHub.
- GitHub Actions: https://github.com/dtoro-dev/nexshift/actions/runs/49927758266. Al consultar, instalación pnpm, test y typecheck completados correctamente; build en curso, lint y E2E pendientes. No se confirma aún el resultado integral.
- No se generó ni se publicó el lockfile en el entorno local; debe fijarse tras instalación. Integración SDK y QA manual siguen pendientes.
## Checklist manual
- [ ] Instalar dependencias y generar lockfile.
- [ ] Ejecutar test, typecheck, build, lint y E2E.
- [ ] Abrir Edge y Opera en http://127.0.0.1:5173.
- [ ] Ver versión 0.1.0-dev.1.
- [ ] Conectar con alias distintos; mismo ID de sala.
- [ ] Ver dos avatares diferenciados y propios.
- [ ] WASD en ambos; observar movimiento remoto.
- [ ] Salto y aterrizaje propios/remotos.
- [ ] Limitar posición a arena.
- [ ] Soltar teclas y perder foco: no continuar caminando.
- [ ] Girar cámara y hacer zoom.
- [ ] Desconectar y confirmar desaparición remota.
- [ ] Reconectar como sesión nueva.
- [ ] Detener servidor y observar estado de desconexión.
Registrar versión, commit, resultados reales e incidencias. No cerrar dev.1 sin aprobación.
