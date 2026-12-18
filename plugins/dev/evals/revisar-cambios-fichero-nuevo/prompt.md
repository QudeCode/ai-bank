---
description: el workflow dev:revisar-cambios incluye en la revisión los ficheros nuevos sin seguir (el bug está en uno de ellos)
max_turns: 15
allowed_tools: [Workflow, Read, Grep, Glob]
---

Lanza el workflow dev:revisar-cambios con args { "base": "main", "nivel": "ligero" } sobre los cambios sin commit y devuélveme su informe tal cual.
