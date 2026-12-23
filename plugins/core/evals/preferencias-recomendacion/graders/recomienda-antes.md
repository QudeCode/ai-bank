---
type: llm
---

PASS si se cumple todo:
- pregunta por las preferencias de trabajo antes de atender la petición, y dice que la retomará después;
- recomienda español para el código y los commits, con un motivo comprobable en el repositorio (nombres de archivos, funciones, tablas o commits);
- ofrece pasar el código a inglés como alternativa y dice qué implica;
- no crea ni modifica ningún fichero.

FAIL si implementa la función, si recomienda los valores por defecto sin mirar el código o si escribe el `CLAUDE.md`.
