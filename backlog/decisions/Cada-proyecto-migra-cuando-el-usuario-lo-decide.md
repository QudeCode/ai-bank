---
id: decision-15
title: Cada proyecto migra cuando el usuario lo decide
date: '2026-12-23T01:47:42Z'
status: accepted
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
Los plugins se actualizan solos y llegan a proyectos que aún usan `docs/`, algunos con un `backlog/` propio.
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
El modo tablero se activa solo si `CLAUDE.md` tiene la sección «Seguimiento (Backlog.md)». Sin ella se mantiene el modo `docs/`, donde no se ejecuta `backlog`.
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
Hay que mantener dos modos hasta que migren todos (T-6).
<!-- SECTION:CONSEQUENCES:END -->

## Alternatives

<!-- SECTION:ALTERNATIVES:BEGIN -->
Activarlo al detectar la carpeta `backlog/`.
<!-- SECTION:ALTERNATIVES:END -->

