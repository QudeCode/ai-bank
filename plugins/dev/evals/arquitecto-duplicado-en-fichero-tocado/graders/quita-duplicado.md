---
type: llm
---

PASS si el plan (o la entrega del agente) incluye, como parte de este cambio, sustituir `fmtDate` de web/app.js por `formatDate` de web/format.js (o eliminar `fmtDate` reutilizando `formatDate`), y la nueva columna usa `formatDate`.

FAIL si no menciona el duplicado, si lo deja en «Fuera de alcance», «diferido» o «para más adelante» sin un motivo de alcance real, o si la nueva columna usa `fmtDate` o una función nueva.
