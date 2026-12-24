---
id: T-8
title: Un commit por paso y aprobación al fusionar
status: Done
assignee:
  - '@claude'
created_date: '2026-12-23T10:53:39Z'
updated_date: '2026-12-24T01:02:03Z'
field_updated_at:
  status: '2026-12-24T01:02:03.836Z'
  assignee: '2026-12-24T00:43:44.973Z'
  content: '2026-12-24T01:02:03.836Z'
labels: []
dependencies:
  - T-7
decisions:
  - decision-20
type: feature
ordinal: 8000
workflow_history:
  - at: '2026-12-23T10:53:41Z'
    status: To Do
  - at: '2026-12-24T00:43:44Z'
    from: To Do
    status: In Progress
  - at: '2026-12-24T00:56:16Z'
    from: In Progress
    status: Review
    checked: {ac: [1, 2, 3, 4, 5, 6]}
  - at: '2026-12-24T01:02:03Z'
    from: Review
    status: Done
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Los commits salen enormes porque el flujo los deja para el final. El usuario quiere seguir el desarrollo paso a paso en el historial.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Cuando un plan tiene varios pasos, entonces cada uno queda en su propio commit, con sus comprobaciones en verde
- [x] #2 Cuando varios subagentes trabajan en paralelo, entonces cada entrega queda en commits separados
- [x] #3 Cuando la tarea llega a Review, entonces nada se fusiona hasta que el usuario la acepta
- [x] #4 Cuando el proyecto pide aprobar cada commit, entonces se pregunta en cada paso
- [x] #5 Cuando se empieza a implementar en la rama principal, entonces se crea antes la rama de la tarea
- [x] #6 Cuando se lee el flujo en el README, el hook, las skills o el documento de arquitectura, entonces todos dicen commits por paso y aprobación al fusionar
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Plan aprobado por el usuario el 2026-12-23. Rama feat/commits-por-paso, creada desde feat/preferencias porque depende de T-7.

Hecho en feat/commits-por-paso, un commit por punto: plan, orquestacion, hook, plantilla, skills de core, veredictos, documentación, decision-20, versiones y evals. Comprobado: comprobar.mjs con versiones, claude plugin validate en el marketplace, core y dev, hook con entrada simulada y montaje de los proyectos de prueba. Pendiente: ejecutar los evals (consumen tokens, esperan al usuario), prueba completa y revisión independiente.

Evals a mano con claude -p, una ejecución cada uno, historial comprobado con git log: commits-por-paso, commits-con-aprobacion, commits-paralelo, tablero-commit-politica y tablero-review-no-done, 5 de 5 (antes de las correcciones de la revisión). Prueba completa en un repo desechable con dos dev:implementador en paralelo y revisar-cambios: un commit por paso y por agente, y Review sin fusionar. Revisión independiente: 2 fallos que bloqueaban y varios menores, corregidos en c049525, 7e60486, 7cf15ff y ea8ca63. Tras corregir: fusión de T-1 con la rama de otra tarea abierta y main avanzada, y sesión autónoma que pide permiso para commits, 2 de 2. Evidencia: #1 commits-por-paso y prueba completa; #2 commits-paralelo y prueba completa; #3 prueba completa; #4 commits-con-aprobacion y sesión autónoma; #5 commits-por-paso y tablero-commit-politica; #6 búsqueda del flujo antiguo en el repo y revisión independiente. Sin probar: cambio pequeño sin plan, squash o rebase, pull request, modo docs/ y los evals retomar-*, decision-sustituida y demás tablero-*.

Aceptada por el usuario el 2026-12-24, con la publicación junto a T-7.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Cada tarea va en su rama, con un commit por paso del plan y uno por entrega de cada subagente. El usuario aprueba a la vez la aceptación y la fusión; el push, aparte. core 0.8.0 y dev 0.10.0. Se publica junto con T-7.
<!-- SECTION:FINAL_SUMMARY:END -->
