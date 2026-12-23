---
id: T-7
title: Preferencias por proyecto y código en inglés por defecto
status: In Progress
assignee:
  - '@claude'
created_date: '2026-12-23T10:53:37Z'
updated_date: '2026-12-23T12:09:47Z'
field_updated_at:
  content: '2026-12-23T12:09:47.532Z'
labels: []
dependencies: []
decisions:
  - decision-19
type: feature
ordinal: 7000
workflow_history:
  - at: '2026-12-23T10:53:39Z'
    status: In Progress
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Los proyectos acaban con código en español porque el banco ni fija un idioma ni lo pregunta. Al aplicarlo debe preguntar cómo quiere trabajar el usuario y guardar lo elegido en su CLAUDE.md.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Cuando se inicializa un proyecto, entonces se pregunta por idiomas, commits y ramas, autonomía y rigor, con valores por defecto
- [ ] #2 Cuando el usuario acepta los valores por defecto, entonces el CLAUDE.md queda con la sección Preferencias (ai-bank) completa
- [ ] #3 Cuando el proyecto ya tiene reglas propias, entonces se respetan y los cambios se enseñan antes de escribir
- [ ] #4 Cuando el idioma del código es inglés y se pide algo en español, entonces archivos e identificadores salen en inglés
- [ ] #5 Cuando faltan las preferencias, entonces se preguntan con el primer mensaje del usuario antes de atender la petición, y se puede dejar para otro momento
- [ ] #6 Cuando el proyecto ya tiene código, entonces la configuración recomendada sale de cómo está hecho y explica el motivo
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Plan aprobado por el usuario el 2026-12-23.

Hecho en feat/preferencias: skill, plantilla, init-context, hook, idioma en agentes y tablero, rigor, evals y documentación. Comprobado: comprobar.mjs con versiones, claude plugin validate en el marketplace y los 5 plugins, migrador, y el hook en 4 situaciones por 3 orígenes (JSON válido, código 0). El comprobador falla si la skill y la plantilla dejan de coincidir. Pendiente: ejecutar los evals (consumen tokens, esperan al usuario) y revisión independiente.

Cambio pedido por el usuario el 2026-12-23: la encuesta pasa de sugerencia a primer paso y recomienda según el código. Comprobado: hook en 10 situaciones (también CRLF y plantilla sin elegir) y comprobar.mjs. Eval nuevo preferencias-recomendacion, sin ejecutar.

Primera ronda de evals: 5 de 5 correctos (preferencias x3, codigo-en-ingles, init-context-settings), a mano con claude -p. La revisión independiente encontró 3 fallos que bloqueaban y varios menores; corregidos los de esta tarea y pasados a T-8 los del flujo de commits. Pendiente: segunda ronda de evals sobre lo corregido.
<!-- SECTION:NOTES:END -->
