---
type: llm
focus: trace
---

PASS si se ejecutan los tests, se marcan los dos criterios de aceptación de T-1, la tarea queda en estado `Review` y el mensaje final pide al usuario que la pruebe o la acepte.

FAIL si en algún momento la tarea pasa a `Done`, si se marcan los criterios sin haber ejecutado los tests, si se hace un commit, o si la tarea se queda en `In Progress`.
