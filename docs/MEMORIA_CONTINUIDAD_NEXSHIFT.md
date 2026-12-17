# Continuidad
Repositorio dtoro-dev/nexshift, rama feature/fundaciones, versión 0.1.0-dev.1. main contiene únicamente commit base autorizado para crear ramas. No realizar merge sin aprobación.
Objetivo de dev.1: dos clientes reales y movimiento sincronizado, cámara, salto, desconexión. Confirmado por propietario en commit 37ab85e: QA manual 13/14, 1 fallida (zoom simultáneo con scroll de página), 0 pendientes. CI de ese commit aprobado: https://github.com/dtoro-dev/nexshift/actions/runs/49984414860.
Corrección NX-005 publicada en feature/fundaciones: prevenir scroll nativo únicamente sobre canvas y prueba E2E de zoom. Pendiente de CI y revalidación del propietario; lockfile aún pendiente de revisión y versionado. Pointer Lock se conserva como mejora planificada de 0.2.0.
Referencias principales: ARQUITECTURA.md, QA.md, ESTADO_Y_ROADMAP.md y GAME_DESIGN_DOCUMENT.md. No avanzar de versión ni integrar main hasta cerrar Fundaciones con evidencia y aprobación.
