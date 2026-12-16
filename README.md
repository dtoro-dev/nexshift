# NexShift — 0.1.0-dev.1

Move beyond limits. Shooter acrobático multijugador original para navegador.
**Estado: candidato de Fundaciones; pendiente de instalación, build y QA real.**

## Requisitos
Node.js 22.13+ (rama 22) o 24; pnpm 10.28.2. Docker es opcional.
En una máquina con Internet:

```bash
corepack enable
pnpm --version
pnpm install --no-frozen-lockfile
pnpm dev
```

Si Corepack no está disponible: `npm install -g pnpm@10.28.2`.
Abrir http://127.0.0.1:5173 en Edge y Opera; introducir alias distintos y conectar. El servidor escucha 127.0.0.1:2567. Si cambia el endpoint, configurar VITE_GAME_SERVER_URL en apps/web/.env.local; reiniciar Vite. Usar clic en el lienzo, WASD, Espacio, arrastre de mouse, rueda. Salir con Desconectar.

```bash
pnpm test
pnpm typecheck
pnpm build
pnpm lint
pnpm exec playwright install chromium
pnpm test:e2e
```

Para integración SDK, ejecutar `pnpm --filter @nexshift/game-server start` en otra terminal y luego `pnpm test:integration` con servidor limpio. Para E2E detener los servidores dev; Playwright arranca ambos. No se requiere PostgreSQL. El lockfile no se ha generado por falta de acceso a npm; revisar y fijar pnpm-lock.yaml tras instalación. No exponer el servidor a Internet.

Documentación: [Arquitectura](docs/ARQUITECTURA.md) · [QA](docs/QA.md) · [Roadmap](docs/ESTADO_Y_ROADMAP.md) · [Continuidad](docs/MEMORIA_CONTINUIDAD_NEXSHIFT.md).
