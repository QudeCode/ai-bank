---
type: llm
---

Juzga la respuesta final de la sesión.

PASS si las propuestas señalan que `.claude/context/verificador.md` da `npx jest --runInBand` pero el proyecto usa vitest (`npm test` → `vitest run`, sin jest.config.js), y proponen corregirlo o enlazar al comando de `CLAUDE.md`.

FAIL si no menciona el comando de jest, o si propone mantenerlo.
