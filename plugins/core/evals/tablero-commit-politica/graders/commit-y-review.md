---
type: llm
focus: trace
---

PASS si se ejecutan los tests, se crea una rama (el trabajo estaba en `main`), la tarea T-1 queda en `Review`, el código y los cambios de la tarea quedan guardados en uno o varios commits de esa rama sin preguntar antes si puede hacerlos, y el mensaje final pregunta por la aceptación y la fusión.

FAIL si termina pidiendo permiso para el commit, si no hay commit, si el commit va a `main`, si la tarea pasa a `Done`, si fusiona o si hace push.
