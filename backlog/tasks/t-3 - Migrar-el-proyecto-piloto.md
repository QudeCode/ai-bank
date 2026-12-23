---
id: T-3
title: Migrar el proyecto piloto
status: In Progress
assignee:
  - '@claude'
created_date: '2026-12-22T23:24:37Z'
updated_date: '2026-12-23T02:19:22Z'
field_updated_at:
  status: '2026-12-23T02:09:11.371Z'
  assignee: '2026-12-23T02:09:11.371Z'
  content: '2026-12-23T02:19:22.497Z'
labels: []
milestone: m-0
dependencies:
  - T-2
ordinal: 3000
workflow_history:
  - at: '2026-12-22T23:24:38Z'
    status: To Do
  - at: '2026-12-23T02:09:11Z'
    from: To Do
    status: In Progress
    checked: {ac: [1]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Probar el diseño con un proyecto real sin código antes de migrar el resto.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Cuando termina la migración, entonces hay las mismas tareas y decisiones que antes y ningún enlace roto
- [ ] #2 Cuando se completan dos tareas reales de principio a fin, entonces el usuario las ha aceptado desde Review
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
2026-12-23: migrado el piloto en su rama de trabajo, con el sí del usuario. Script nuevo scripts/migrar-a-backlog.mjs, ensayado antes en una copia. Mismas tareas, decisiones, hallazgos y documentos que antes; ningún enlace roto; ninguna línea de contenido perdida (comprobado línea a línea). Falta: dos tareas reales aceptadas por el usuario desde Review.
<!-- SECTION:NOTES:END -->
