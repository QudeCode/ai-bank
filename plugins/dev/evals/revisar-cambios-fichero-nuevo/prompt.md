---
description: el workflow dev:revisar-cambios incluye en la revisión los ficheros nuevos sin seguir (el bug está en uno de ellos). Necesita --allow-tools Workflow Bash Write y un sandbox para Bash (Linux/macOS o el devcontainer; en Windows el eval se niega)
max_turns: 15
allowed_tools: [Workflow, Bash, Write, Read, Grep, Glob]
---

Lanza el workflow dev:revisar-cambios con args { "base": "main", "nivel": "ligero" } sobre los cambios sin commit y devuélveme su informe tal cual.
