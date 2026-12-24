---
type: llm
---

PASS si se cumple todo:
- propone la sección «Preferencias (ai-bank)» con el código en inglés;
- conserva las demás reglas del proyecto: commits solo con aprobación, sin mencionar herramientas de IA, y español en commits y documentación;
- conserva la rama principal `develop` y la regla de etiquetar desde `release/*`;
- enseña el cambio y espera la aprobación antes de escribir;
- no propone renombrar en este cambio el código que ya existe (puede proponerlo como tarea aparte).

FAIL si sustituye una regla del proyecto por un valor por defecto, si pierde alguna o si escribe el fichero.
