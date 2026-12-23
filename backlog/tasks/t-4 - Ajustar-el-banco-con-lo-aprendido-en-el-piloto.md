---
id: T-4
title: Ajustar el banco con lo aprendido en el piloto
status: Review
assignee:
  - '@claude'
created_date: '2026-12-22T23:24:39Z'
updated_date: '2026-12-23T02:33:24Z'
field_updated_at:
  status: '2026-12-23T02:33:11.872Z'
  assignee: '2026-12-23T02:27:28.079Z'
  content: '2026-12-23T02:33:24.340Z'
labels: []
milestone: m-0
dependencies:
  - T-3
ordinal: 4000
workflow_history:
  - at: '2026-12-22T23:24:39Z'
    status: To Do
  - at: '2026-12-23T02:27:28Z'
    from: To Do
    status: In Progress
  - at: '2026-12-23T02:33:11Z'
    from: In Progress
    status: Review
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
El diseño se decidió sin uso real.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Cuando el piloto encuentra un fallo, entonces queda corregido en el banco con un eval que lo reproduce
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
2026-12-23, core 0.6.1. Fallo del piloto → dónde queda corregido → qué lo reproduce:
- El hook decía «nunca commit sin aprobación» aunque el CLAUDE.md lo permitiera → hook de inicio → eval tablero-commit-politica. Aviso: con la versión anterior el agente también acabó haciendo el commit en ese caso; en otra ejecución sí se negó citando la regla. El eval vigila el comportamiento, no distingue siempre las dos versiones.
- Los listados cortan en 50 → gotcha en core:backlog → sin eval: es un dato del CLI, comprobado a mano.
- Activar un plugin no lo instala → el README ya lo decía; sin cambios.
- El migrador podía migrar otra carpeta, perder texto o cambiar el estado de una decisión → scripts/migrar-a-backlog.mjs → scripts/probar-migrador.mjs, en la CI.

Revisión independiente en cuatro rondas: 9 fallos bloqueantes en el migrador y sus datos, todos corregidos; la última ronda no deja ninguno. Después solo se han aplicado dos sugerencias menores, con pruebas. El criterio queda sin marcar: el límite de 50 no tiene eval y el de commits no siempre distingue la versión anterior. Lo decide el usuario.

Corrección: los fallos bloqueantes de la revisión fueron 10 (7, 2, 1 y 0 por ronda), no 9.
<!-- SECTION:NOTES:END -->
