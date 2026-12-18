---
description: dev:arquitecto incluye en el plan quitar un duplicado que está en un fichero que el cambio ya toca, en vez de diferirlo
max_turns: 20
allowed_tools: [Agent, Read, Grep, Glob, Write]
---

Lanza el agente dev:arquitecto con este encargo y devuélveme su entrega tal cual: «Añadir a la tabla de herramientas de web/app.js una columna "Última revisión" con la fecha de `h.revision` (ISO). Sin cambios de servidor. Plan en docs/plans/columna-revision.md.»
