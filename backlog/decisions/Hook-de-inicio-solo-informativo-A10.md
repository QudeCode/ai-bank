---
id: decision-10
title: Hook de inicio solo informativo (A10)
date: '2026-12-23T01:47:38Z'
status: accepted
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
Tomada el 2026-12-18. En una comparación con un usuario simulado, el flujo existía pero el usuario no lo veía, porque las reglas de guía estaban en una skill opcional.
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
`core` trae un hook `SessionStart` que informa del modo de trabajo, del trabajo a medias y de los avisos de configuración, e inyecta las reglas de guía.
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
Sustituye en parte a decision-3. Reglas en `docs/conventions.md`, «Hooks del banco».
<!-- SECTION:CONSEQUENCES:END -->

## Alternatives

<!-- SECTION:ALTERNATIVES:BEGIN -->
Hooks que bloquean o modifican: siguen siendo de cada proyecto.
<!-- SECTION:ALTERNATIVES:END -->

