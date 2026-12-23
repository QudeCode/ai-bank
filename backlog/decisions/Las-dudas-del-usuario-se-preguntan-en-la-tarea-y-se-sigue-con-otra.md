---
id: decision-14
title: Las dudas del usuario se preguntan en la tarea y se sigue con otra
date: '2026-12-23T01:47:41Z'
status: accepted
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
El usuario no siempre está presente cuando surge una duda.
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
Lo que solo puede decidir el usuario queda como pregunta en la tarea. El agente sigue con otra tarea ya aprobada e independiente; si no la hay, para.
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
El usuario responde en «Waiting for you». Un proyecto puede fijar otra política en su `CLAUDE.md`.
<!-- SECTION:CONSEQUENCES:END -->

## Alternatives

<!-- SECTION:ALTERNATIVES:BEGIN -->
Decidir por el usuario o parar siempre.
<!-- SECTION:ALTERNATIVES:END -->

