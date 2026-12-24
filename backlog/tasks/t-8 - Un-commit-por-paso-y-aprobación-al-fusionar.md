---
id: T-8
title: Un commit por paso y aprobación al fusionar
status: In Progress
assignee:
  - '@claude'
created_date: '2026-12-23T10:53:39Z'
updated_date: '2026-12-24T00:47:43Z'
field_updated_at:
  status: '2026-12-24T00:43:44.973Z'
  assignee: '2026-12-24T00:43:44.973Z'
  content: '2026-12-24T00:47:43.426Z'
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
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Los commits salen enormes porque el flujo los deja para el final. El usuario quiere seguir el desarrollo paso a paso en el historial.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Cuando un plan tiene varios pasos, entonces cada uno queda en su propio commit, con sus comprobaciones en verde
- [ ] #2 Cuando varios subagentes trabajan en paralelo, entonces cada entrega queda en commits separados
- [ ] #3 Cuando la tarea llega a Review, entonces nada se fusiona hasta que el usuario la acepta
- [ ] #4 Cuando el proyecto pide aprobar cada commit, entonces se pregunta en cada paso
- [ ] #5 Cuando se empieza a implementar en la rama principal, entonces se crea antes la rama de la tarea
- [ ] #6 Cuando se lee el flujo en el README, el hook, las skills o el documento de arquitectura, entonces todos dicen commits por paso y aprobación al fusionar
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Plan aprobado por el usuario el 2026-12-23. Rama feat/commits-por-paso, creada desde feat/preferencias porque depende de T-7.

Hecho en feat/commits-por-paso, un commit por punto: plan, orquestacion, hook, plantilla, skills de core, veredictos, documentación, decision-20, versiones y evals. Comprobado: comprobar.mjs con versiones, claude plugin validate en el marketplace, core y dev, hook con entrada simulada y montaje de los proyectos de prueba. Pendiente: ejecutar los evals (consumen tokens, esperan al usuario), prueba completa y revisión independiente.
<!-- SECTION:NOTES:END -->
