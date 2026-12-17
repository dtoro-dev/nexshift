# QA — 0.1.0-dev.1
Estado inicial: candidato, no aprobado. El entorno de implementación carece de acceso directo a npm y GitHub por DNS; pnpm y Docker no disponibles. Se prepararon pruebas unitarias node:test, integración SDK contra servidor real y Playwright con dos contextos. Instalación, build, lint, integración y navegador pendientes. 
## Evidencia ejecutada
- Commit de implementación: `91ea3b20262c08523fc8766ae7af57a5923264a7`.
- Node.js 22.16.0: `node --experimental-strip-types --disable-warning=ExperimentalWarning --test tests/unit/*.test.ts`.
- 9 aprobadas, 0 fallidas, 0 omitidas. Archivos de simulación, configuración, tipos y pruebas contrastados mediante `git hash-object` con los blobs de GitHub.
- GitHub Actions: https://github.com/dtoro-dev/nexshift/actions/runs/49927758266. Instalación, 9/9 unitarias, typecheck, build y lint aprobados. Playwright no pudo instalar Chromium en Ubuntu 26.04; E2E omitido.
- No se generó ni se publicó el lockfile en el entorno local; debe fijarse tras instalación. Integración SDK y QA manual siguen pendientes.
## Incidencias de entorno — 16/12/2026
- Windows: 9/9 unitarias aprobadas con Node 26.13.1; fuera de la matriz soportada. `pnpm self-update` cambió el gestor del proyecto de 10.28.2 a 12.29.0 y dejó dependencias incompletas al bloquear dos publicaciones recientes (`is-core-module@2.19.0`, `ws@8.23.3`). Typecheck, build, lint y arranque locales no aprobados.
- Corrección: mantener pnpm 10.28.2, fijar `minimumReleaseAge: 1440` en workspace, regenerar lockfile desde instalación limpia y usar Node 22 o 24. No desactivar políticas de seguridad.
- CI: fijar Ubuntu 24.04 para Playwright 1.58.2. Pendiente de nueva ejecución y QA local. No se modifican mecánicas ni versión.
## Incidencia de arranque — 17/12/2026
- CI https://github.com/dtoro-dev/nexshift/actions/runs/49928571454: instalación, unitarias, typecheck, build, lint e instalación Chromium aprobados; E2E falla antes de iniciar servidor: annotations.ts:281, TypeError reading constructor, __decorateElement en packages/protocol/src/index.ts.
- Windows: interfaz Vite visible (0.1.0-dev.1), conexión devuelve MatchMakeError: Failed to fetch y terminal señala annotations.ts:281. El servidor no arranca.
- Corrección: registrar campos Colyseus explícitamente mediante la función type sobre el prototipo; declarar campos sin emitir propiedades y asignar valores después de super(). Se conserva el contrato de red. Añadida prueba de carga de schema con tsx en CI. Nueva ejecución y prueba real pendientes; no se cambia de versión.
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

## QA manual del propietario — 17/12/2026
- Versión 0.1.0-dev.1, commit 37ab85e. 13/14 aprobadas, 1 fallida, 0 pendientes.
- APROBADO: versión, escenario 3D, dos navegadores independientes, personajes diferenciados, movimiento, rotación de cámara mediante mouse, salto y aterrizaje, salto remoto, límites, detener movimiento al perder foco, eliminar personaje al desconectar, reconectar, detectar caída del servidor.
- FALLIDO: acercar y alejar cámara; funciona el zoom pero también se desplaza verticalmente la página.
- CI del commit 37ab85e: https://github.com/dtoro-dev/nexshift/actions/runs/49984414860 — instalación, unitarias, schema, typecheck, build, lint, Chromium y E2E aprobados. La prueba SDK separada no figura en ese pipeline.
- NX-005: conflicto rueda del mouse / scroll. Corrección: listener wheel no pasivo en canvas, preventDefault sin detener propagación a Babylon; eliminar listener al desmontar. Añadida regresión Playwright de zoom en ambas direcciones y scroll fuera del canvas. Revalidación pendiente.
- Observación de usabilidad: mantener clic para rotación de cámara es comportamiento provisional; Pointer Lock queda planificado para 0.2.0, no se introduce ahora.
- Lockfile pendiente de revisión y versionado. No cerrar Fundaciones hasta revalidar NX-005 y lockfile.
