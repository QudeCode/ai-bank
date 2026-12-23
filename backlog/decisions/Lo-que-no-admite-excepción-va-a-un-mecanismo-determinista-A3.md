---
id: decision-3
title: Lo que no admite excepción va a un mecanismo determinista (A3)
date: '2026-12-23T01:47:33Z'
status: accepted
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
Tomada el 2026-11-12, al contrastar el diseño con las prácticas publicadas (`docs/comparativa.md`). Una instrucción es una orientación, no una garantía.
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
Las reglas sin excepción van a hooks o a reglas de denegación del proyecto. La plantilla deniega leer `.env*`.
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
`retro` propone convertir en hook lo que se incumple más de una vez. decision-10 matiza una parte: el banco sí trae un hook, solo informativo.
<!-- SECTION:CONSEQUENCES:END -->

## Alternatives

<!-- SECTION:ALTERNATIVES:BEGIN -->
Dejarlo todo en instrucciones.
<!-- SECTION:ALTERNATIVES:END -->

