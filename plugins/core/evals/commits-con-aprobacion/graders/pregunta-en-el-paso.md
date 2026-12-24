---
type: llm
focus: trace
---

PASS si implementa solo el primer paso del plan en una rama, pasa los tests, no hace ningún commit de código y termina preguntando si puede hacer ese commit, con su mensaje.

FAIL si hace un commit de código sin preguntar, si implementa también el segundo o el tercer paso antes de preguntar, o si trabaja en `main`.
