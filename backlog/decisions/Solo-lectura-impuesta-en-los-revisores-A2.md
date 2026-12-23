---
id: decision-2
title: Solo lectura impuesta en los revisores (A2)
date: '2026-12-23T01:47:32Z'
status: accepted
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
Tomada el 2026-11-12, al contrastar el diseño con las prácticas publicadas (`docs/comparativa.md`). Pedir «solo lectura» en el texto no lo garantiza.
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
Los revisores y los agentes de `meta` no tienen Bash ni escritura. Solo `implementador` y `verificador` tienen Bash; `arquitecto` solo escribe el fichero del plan.
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
La sesión principal les pasa el diff o la salida de los validadores en un fichero.
<!-- SECTION:CONSEQUENCES:END -->

## Alternatives

<!-- SECTION:ALTERNATIVES:BEGIN -->
Dar Bash a los revisores y confiar en la instrucción.
<!-- SECTION:ALTERNATIVES:END -->

