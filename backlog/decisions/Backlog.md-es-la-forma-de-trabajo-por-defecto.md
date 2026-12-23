---
id: decision-11
title: Backlog.md es la forma de trabajo por defecto
date: '2026-12-23T01:47:39Z'
status: accepted
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
El usuario quiere ver el progreso y revisar el trabajo de los agentes en todos sus proyectos. Los planes, notas y decisiones en `docs/` no se podían seguir en un tablero.
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
Todo el banco se adapta a Backlog.md 2.x: el plan, los criterios, las preguntas y la evidencia viven en la tarea. Los comandos están solo en `core:backlog`.
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
Depende de una herramienta reciente con un solo mantenedor. Los datos son Markdown en git, así que se conservan si se abandona.
<!-- SECTION:CONSEQUENCES:END -->

## Alternatives

<!-- SECTION:ALTERNATIVES:BEGIN -->
Enlazar Backlog.md y dejar los planes en `docs/plans/`. Usar otra herramienta de tablero.
<!-- SECTION:ALTERNATIVES:END -->

