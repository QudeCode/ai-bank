---
id: T-1
title: Comprobar Backlog.md 2.x antes de adoptarlo
status: Done
assignee:
  - '@claude'
created_date: '2026-12-22T23:24:36Z'
updated_date: '2026-12-23T01:55:28Z'
field_updated_at:
  status: '2026-12-23T01:55:28.958Z'
  assignee: '2026-12-22T23:26:08.523Z'
  content: '2026-12-22T23:45:34.217Z'
labels: []
milestone: m-0
dependencies: []
ordinal: 1000
workflow_history:
  - at: '2026-12-22T23:24:36Z'
    status: To Do
  - at: '2026-12-22T23:25:20Z'
    from: To Do
    status: Review
  - at: '2026-12-22T23:26:08Z'
    from: Review
    status: In Progress
    checked: {ac: [1, 2, 3]}
  - at: '2026-12-22T23:26:09Z'
    from: In Progress
    status: Review
  - at: '2026-12-23T01:55:28Z'
    from: Review
    status: Done
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
La 2.x es reciente y migra los datos en el primer uso. Hay que saber qué soporta antes de rehacer el banco.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Cuando se carga en una tarea un plan de 25.000 caracteres con títulos, comillas y código, entonces se guarda idéntico
- [x] #2 Cuando se ensaya la 2.x sobre copias de proyectos con datos de la 1.x, entonces se conservan todas las tareas
- [x] #3 Cuando se importa una decisión con su número, entonces la siguiente creada continúa la serie
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Probado con backlog.md 2.0.5 en Windows 11:
- Plan de 25.041 caracteres con títulos, comillas y código: idéntico al leerlo. 45.000 no caben en un comando.
- El lanzador de Windows (gestor de Node que pasa por `backlog.cmd`) rechaza argumentos con saltos de línea o comillas, desde PowerShell y desde Git Bash (`InvalidBatchScriptArg`). Resuelto con `plugins/core/scripts/backlog.mjs`.
- Copias de proyectos con datos de la 1.x: se conservan todas las tareas y `backlog doctor` sale limpio.
- Una decisión importada con su número: la siguiente creada continúa la serie.
- `Done` solo exige los criterios de aceptación; una Definition of Done abierta no lo impide.
- Los documentos admiten edición a mano del cuerpo sin perder metadatos.
<!-- SECTION:NOTES:END -->
