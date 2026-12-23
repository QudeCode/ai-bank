---
id: decision-6
title: Una sola fuente por dato en el proyecto (A6)
date: '2026-12-23T01:47:35Z'
status: accepted
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
Tomada el 2026-11-12, al contrastar el diseño con las prácticas publicadas (`docs/comparativa.md`). `CLAUDE.md` y los contextos podían duplicarse.
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
`CLAUDE.md` guarda comandos, reglas duras y política de commits. `.claude/context/<agente>.md`, solo lo de su rol. Las skills del proyecto, el conocimiento extenso.
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
Se enlaza en vez de copiar.
<!-- SECTION:CONSEQUENCES:END -->

## Alternatives

<!-- SECTION:ALTERNATIVES:BEGIN -->
<!-- SECTION:ALTERNATIVES:END -->

