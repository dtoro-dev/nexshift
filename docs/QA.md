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

## Revalidación NX-005 — 17/12/2026
- Commit evaluado: d117c5e. QA focalizado del propietario: 7/7 aprobadas, 0 fallidas, 0 pendientes: acercar, alejar, bloquear scroll sobre canvas, permitir scroll fuera, conservar rotación, movimiento y salto, sincronización entre navegadores. NX-005 resuelta. Resultado funcional consolidado del alcance original: 14/14 (13 iniciales y caso corregido); no es una nueva ejecución completa de las 14 pruebas.
- Windows, Node 26.13.1 y pnpm 10.28.2: test 9/9, typecheck de ambas apps, build Vite y lint aprobados. Node 26 continúa fuera de engines; no se modifica la matriz. Build advierte chunk principal 7717.10 kB (gzip 1750.60 kB); optimización pendiente, sin error de build.
- CI del mismo commit: https://github.com/dtoro-dev/nexshift/actions/runs/49985400295 — todas las etapas aprobadas, 9 unitarias, 1 prueba schema y 2 E2E Playwright (2/2, 10.3 s). Prueba SDK independiente no ejecutada en ese pipeline.
- Pointer Lock sigue pendiente para 0.2.0: el propietario confirma rotación mediante clic sostenido; no reabre NX-005.
- Lockfile existe localmente sin seguimiento Git. Pendiente revisar, validar instalación congelada, versionar y ejecutar CI con lockfile congelado antes de preparar 0.1.0. No merge ni cierre de versión todavía.

## NX-006 — Auditoría de dependencias, 17/12/2026
- El propietario validó `pnpm install --frozen-lockfile` con pnpm 10.28.2 (8 workspaces); publicó pnpm-lock.yaml en e389ffb. Node 26.13.1 continúa fuera de la matriz. Los scripts de instalación esbuild y msgpackr-extract fueron omitidos por política; no se autorizaron indiscriminadamente.
- `pnpm audit`: 11 avisos (4 críticos, 6 moderados, 1 bajo). Vitest (GHSA-5xrq-8626-4rwp, GHSA-82fw-gwwq-j7x9), Tinypool (GHSA-5gmw-xhrv-c9v3, GHSA-85c8-ppgw-ccpr), Vite (GHSA-p4f5-76q4-ffq7), @vitest/mocker (GHSA-82fw-gwwq-j7x9, GHSA-qxg6-89mg-rqv8), minimatch (GHSA-g3hv-75wg-m249, GHSA-c859-jr93-m5j4), semver (GHSA-rfgr-cjwv-66j6) y esbuild (GHSA-g7r4-m6w7-qqqr).
- Bloqueada liberación 0.1.0 y merge hasta corregir y reauditar. No hay evidencia de explotación. Mantener servidores dev en loopback, detener mientras se actualizan dependencias.
- Propuesta focalizada: retirar temporalmente Vitest 3.2.4 (las pruebas actuales usan node:test y Playwright), Vite 7.3.8, typescript-eslint 8.75.0, tsx 4.23.16, override específico @pm2/io>semver 7.8.6 y revisar árbol resuelto. Mantener minimumReleaseAge: 1440 y pnpm 10.28.2. La propuesta no acredita resolución ni compatibilidad hasta instalar y probar. No modificar Colyseus, Babylon ni React.
- El nuevo lockfile debe ser generado por pnpm, validado con instalación congelada, auditado, y publicado junto a los manifiestos. CI congelado y prueba SDK pendientes. No avanzar a 0.2.0.

## Revalidación NX-006 — 17/12/2026
- Corrección publicada por propietario: 9f1d0c89dc2bbc2f063e425d12ed1f1d72da47a2. Manifiestos y lockfile actualizados; Vitest retirado, Vite 7.3.8, typescript-eslint 8.75.0, tsx 4.23.16, Playwright 1.60.0, override @pm2/io>semver 7.8.6; se mantiene minimumReleaseAge 1440.
- Auditoría local posterior a actualizar Playwright: cero vulnerabilidades conocidas (antes 11). Instalación de Chromium y Headless Shell aprobada; Playwright E2E 2/2 en Windows, 11.6 s. La regresión completa de unitarias, schema, typecheck, build y lint sobre las dependencias definitivas requiere evidencia CI o local adicional.
- QA manual reportado por propietario: 9/9 aprobadas, cero fallidas y pendientes, sin observaciones. Versión, dos navegadores independientes, ambos personajes, WASD, salto, rotación y zoom, sincronización, desconexión y reconexión. El reporte no consignó hash; el commit remoto de corrección se verificó por separado.
- Se conserva advertencia Node 26 fuera de matriz, DEP0205 y ESLint 9 sin soporte. Auditoría de dependencias no equivale a garantía de ausencia de vulnerabilidades.
- Siguiente control: CI con instalación congelada, pnpm audit sin exclusiones y prueba de integración SDK contra servidor real en puerto aislado. Cierre de NX-006 condicionado al resultado CI. Sin cambio de versión ni merge.
