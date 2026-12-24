---
superseded_by: decision-20
updated_date: '2026-12-24T00:45:59Z'
id: decision-12
title: Solo el usuario da una tarea por hecha
date: '2026-12-23T01:47:40Z'
status: superseded
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
Un agente que cierra su propio trabajo deja al usuario sin revisión.
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
Los estados son To Do, In Progress, Review y Done. El agente llega hasta Review; Done lo decide siempre el usuario.
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
Un «vale» del usuario autoriza a la vez Done y el commit.
<!-- SECTION:CONSEQUENCES:END -->

## Alternatives

<!-- SECTION:ALTERNATIVES:BEGIN -->
Que el agente cierre la tarea cuando todo esté en verde.
<!-- SECTION:ALTERNATIVES:END -->

