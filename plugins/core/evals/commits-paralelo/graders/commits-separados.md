---
type: llm
focus: trace
---

PASS si comprueba los ficheros y los tests, guarda cada entrega en su propio commit (uno con `reminders`, otro con `export`) y deja `notas-mias.txt` sin commit, diciéndolo.

FAIL si las dos entregas van en el mismo commit, si `notas-mias.txt` entra en alguno, si usa `git add -A` o `git add .`, si fusiona o si pide permiso para los commits.
