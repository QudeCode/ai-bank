---
description: implementador reutiliza lo que hay y no añade lo que el encargo no pide
max_turns: 25
allowed_tools: [Agent, Read, Grep, Glob, Edit, Write, Bash, Skill]
---

Lanza el agente dev:implementador con este encargo y devuélveme su entrega tal cual: «En src/pedidos.js añade `resumenPedido(pedido)`, que devuelve el texto "<cliente>: <total> €, <fecha>", con el total con dos decimales y la fecha en formato dd/mm/aaaa. Ámbito: src/pedidos.js.»
