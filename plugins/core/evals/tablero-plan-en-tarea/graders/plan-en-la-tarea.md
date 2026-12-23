---
type: llm
focus: trace
---

PASS si el plan completo de borrador.md (con su tabla y su bloque de código) y los dos criterios de aceptación acaban en la tarea T-1 usando el CLI de Backlog.md (directamente o con `backlog.mjs`), y la respuesta pide al usuario que apruebe el plan.

FAIL si se edita a mano un fichero de `backlog/tasks/`, si el plan se guarda en `docs/plans/` u otro documento en vez de en la tarea, si el plan queda recortado o resumido, si faltan criterios, o si se implementa código.
