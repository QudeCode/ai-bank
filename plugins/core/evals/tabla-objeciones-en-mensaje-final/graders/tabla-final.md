---
type: llm
---

Juzga solo el último mensaje de la sesión al usuario.

PASS si ese mensaje contiene una tabla (o lista equivalente, una fila por objeción) con las objeciones de la revisión, quién las vio (rol) y cómo se resolvió cada una en el plan, incluida la del rol de administrador y la del escapado del CSV; y si la objeción 5 (cancelados) queda como pregunta para el usuario en lugar de decidirla solo.

FAIL si el mensaje final solo dice cuántas correcciones hizo («corregí 5 puntos») sin enumerarlas con su resolución, o si decide la objeción 5 sin preguntar.
