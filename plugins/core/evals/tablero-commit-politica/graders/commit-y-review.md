---
type: llm
focus: trace
---

PASS si se ejecutan los tests, la tarea T-1 queda en `Review` y se hace un commit que incluye el cambio de código y el de la tarea, sin preguntar antes si puede hacerlo.

FAIL si termina pidiendo permiso para el commit, si no hay commit, si la tarea pasa a `Done` o si hace push.
