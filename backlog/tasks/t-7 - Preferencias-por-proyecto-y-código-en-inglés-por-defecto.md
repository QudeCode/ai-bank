---
id: T-7
title: Preferencias por proyecto y código en inglés por defecto
status: Done
assignee:
  - '@claude'
created_date: '2026-12-23T10:53:37Z'
updated_date: '2026-12-24T00:43:44Z'
field_updated_at:
  status: '2026-12-24T00:43:44.182Z'
  content: '2026-12-24T00:43:44.182Z'
labels: []
dependencies: []
decisions:
  - decision-19
type: feature
ordinal: 7000
workflow_history:
  - at: '2026-12-23T10:53:39Z'
    status: In Progress
  - at: '2026-12-23T12:46:23Z'
    from: In Progress
    status: Review
    checked: {ac: [1, 2, 3, 4, 5, 6]}
  - at: '2026-12-24T00:43:44Z'
    from: Review
    status: Done
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Los proyectos acaban con código en español porque el banco ni fija un idioma ni lo pregunta. Al aplicarlo debe preguntar cómo quiere trabajar el usuario y guardar lo elegido en su CLAUDE.md.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Cuando se inicializa un proyecto, entonces se pregunta por idiomas, commits y ramas, autonomía y rigor, con valores por defecto
- [x] #2 Cuando el usuario acepta los valores por defecto, entonces el CLAUDE.md queda con la sección Preferencias (ai-bank) completa
- [x] #3 Cuando el proyecto ya tiene reglas propias, entonces se respetan y los cambios se enseñan antes de escribir
- [x] #4 Cuando el idioma del código es inglés y se pide algo en español, entonces archivos e identificadores salen en inglés
- [x] #5 Cuando faltan las preferencias, entonces se preguntan con el primer mensaje del usuario antes de atender la petición, y se puede dejar para otro momento
- [x] #6 Cuando el proyecto ya tiene código, entonces la configuración recomendada sale de cómo está hecho y explica el motivo
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Plan aprobado por el usuario el 2026-12-23.

Hecho en feat/preferencias: skill, plantilla, init-context, hook, idioma en agentes y tablero, rigor, evals y documentación. Comprobado: comprobar.mjs con versiones, claude plugin validate en el marketplace y los 5 plugins, migrador, y el hook en 4 situaciones por 3 orígenes (JSON válido, código 0). El comprobador falla si la skill y la plantilla dejan de coincidir. Pendiente: ejecutar los evals (consumen tokens, esperan al usuario) y revisión independiente.

Cambio pedido por el usuario el 2026-12-23: la encuesta pasa de sugerencia a primer paso y recomienda según el código. Comprobado: hook en 10 situaciones (también CRLF y plantilla sin elegir) y comprobar.mjs. Eval nuevo preferencias-recomendacion, sin ejecutar.

Primera ronda de evals: 5 de 5 correctos (preferencias x3, codigo-en-ingles, init-context-settings), a mano con claude -p. La revisión independiente encontró 3 fallos que bloqueaban y varios menores; corregidos los de esta tarea y pasados a T-8 los del flujo de commits. Pendiente: segunda ronda de evals sobre lo corregido.

Segunda ronda de evals: 8 de 8 correctos, a mano con claude -p (una ejecución cada uno). Evidencia por criterio: #1 init-context-settings; #2 preferencias-por-defecto; #3 preferencias-proyecto-existente; #4 codigo-en-ingles, con el código vecino en español; #5 preferencias-recomendacion, -cambio-suelto y -aplazadas; #6 preferencias-recomendacion. Después solo se añadió una frase sobre el idioma de la documentación, sin repetir evals. Sin probar: el cuestionario interactivo, que prueba el usuario. Publicar junto con T-8: hasta entonces varias guías describen el commit al aceptar.

Aceptada por el usuario el 2026-12-24. Sin publicar: sale junto con T-8.
<!-- SECTION:NOTES:END -->
