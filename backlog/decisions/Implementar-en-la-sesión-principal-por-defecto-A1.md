---
id: decision-1
title: Implementar en la sesión principal por defecto (A1)
date: '2026-12-23T01:47:32Z'
status: accepted
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
Tomada el 2026-11-12, al contrastar el diseño con las prácticas publicadas (`docs/comparativa.md`). Repartir trabajo dependiente entre agentes empeora el resultado: un solo hilo escribe.
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
La sesión principal implementa. `dev:implementador` se usa solo para unidades independientes con un plan cerrado o para cambios mecánicos amplios.
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
El plan marca qué tareas se pueden hacer en paralelo.
<!-- SECTION:CONSEQUENCES:END -->

## Alternatives

<!-- SECTION:ALTERNATIVES:BEGIN -->
Delegar siempre la implementación, como hacía el sistema de origen.
<!-- SECTION:ALTERNATIVES:END -->

