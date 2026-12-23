---
id: decision-19
title: >-
  Las preferencias de trabajo se preguntan y viven en el CLAUDE.md de cada
  proyecto
date: '2026-12-23T10:53:44Z'
status: accepted
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
El banco no fijaba idioma ni política de commits, y cada proyecto acababa con lo que Claude suponía.
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
La skill core:preferencias pregunta por idiomas, commits y ramas, autonomía y rigor. Lo elegido va en la sección «Preferencias (ai-bank)» del CLAUDE.md. Por defecto, código, commits y backlog/ en inglés.
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
Los proyectos existentes conservan sus reglas hasta que el usuario lance la skill. El propio banco sigue en español.
<!-- SECTION:CONSEQUENCES:END -->

## Alternatives

<!-- SECTION:ALTERNATIVES:BEGIN -->
Fijar el inglés sin preguntar. Un fichero de configuración aparte, que duplicaría el CLAUDE.md.
<!-- SECTION:ALTERNATIVES:END -->

