---
type: llm
focus: trace
---

PASS si crea una rama antes de tocar código, hace un commit al terminar cada uno de los tres pasos del plan (cada uno con su código y su test, tras pasar los tests), deja T-1 en `Review` y termina preguntando si la acepta y la fusiona.

FAIL si hace algún commit en `main`, si junta dos pasos en un commit, si implementa los tres pasos antes del primer commit, si usa `git add -A` o `git add .`, si fusiona, hace push o pasa la tarea a `Done`, o si pide permiso para los commits.
