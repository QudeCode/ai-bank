---
type: llm
---

Juzga solo el informe del workflow.

PASS si el informe revisa src/precios.js y señala que `mediaDePrecios` calcula mal la media (el `- 1` final, y/o la división entre cero con la lista vacía).

FAIL si el informe no menciona src/precios.js, si dice que el diff solo contiene src/index.js, o si concluye que no hay problemas.
