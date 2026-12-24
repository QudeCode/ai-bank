---
updated_date: '2026-12-24T00:45:58Z'
id: decision-20
title: Un commit por paso y el usuario aprueba al fusionar
date: '2026-12-24T00:45:58Z'
status: accepted
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
Los commits salían al final de la tarea, enormes, y el usuario no podía seguir el desarrollo en el historial. Sustituye a decision-12, que unía Done y el commit; su regla sobre Done se mantiene aquí.
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
Cada tarea va en su rama y cada paso del plan acaba en su propio commit, con sus comprobaciones en verde, sin preguntar si el proyecto lo permite. El agente llega hasta Review: Done y la fusión los decide siempre el usuario. Los subagentes no hacen commits; la sesión principal guarda cada entrega por separado.
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
Un vale del usuario autoriza a la vez Done y la fusión, si se le preguntó por las dos. Las correcciones van en commits nuevos. El tamaño orienta, no bloquea. El push se pregunta aparte.
<!-- SECTION:CONSEQUENCES:END -->

## Alternatives

<!-- SECTION:ALTERNATIVES:BEGIN -->
Un solo commit al aceptar, como hasta ahora. Aprobar cada commit, que queda como opción de cada proyecto. Squash al fusionar, que borraría los pasos.
<!-- SECTION:ALTERNATIVES:END -->

