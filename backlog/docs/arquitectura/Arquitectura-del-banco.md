---
id: doc-1
title: Arquitectura del banco
created_date: '2026-12-23T01:47:45Z'
labels:
  - arquitectura
---
Cómo está montado el banco y cómo llega a los proyectos. Las reglas para escribir cada pieza están en [docs/conventions.md](https://github.com/QudeCode/ai-bank/blob/main/docs/conventions.md).

## Piezas

```mermaid
flowchart LR
  U([Usuario]) <--> C[Sesión principal: coordina, implementa y escribe el tablero]
  C --> CORE[core: flujo, tablero, memoria, contexto]
  C --> DEV[dev: plan, implementación, revisión]
  C --> META[meta: calidad de los agentes]
  C --> STACK[stack-nestjs · stack-react: convenciones por tecnología]
  C <--> T[(backlog/: tareas, decisiones, documentos)]
  DEV -. lee .-> T
  META -. lee .-> T
```

| Plugin | Agentes | Skills | Workflows |
|---|---|---|---|
| `core` | — | `orquestacion`, `backlog`, `memoria`, `init-context`, `preferencias`, `retomar`, `traspaso`, `retro`, `promocionar` | — |
| `dev` | `arquitecto`, `revisor-plan`, `implementador`, `verificador`, `revisor-codigo`, `revisor-ux` | `diseno-codigo`, `modelo-dominio` | `revisar-plan`, `revisar-cambios`, `mejorar-arquitectura` |
| `meta` | `arquitecto-agentes`, `guardian`, `investigador` | — | `auditar-proyecto` |
| `stack-nestjs` | — | `nestjs-backend`, `prisma-datos`, `typeorm-datos` | — |
| `stack-react` | — | `react-frontend` | — |

`core` trae además el hook de inicio, que informa del tablero al abrir sesión, y la plantilla de proyecto.

## Recorrido de una tarea

```mermaid
flowchart TB
  A[To Do] --> B[Plan: arquitecto] --> C[Revisión del plan: revisor-plan] --> D{Apruebas}
  D --> R[Rama de la tarea] --> E[Implementar: un commit por paso] --> F[Verificar y revisar: verificador y revisores] --> G[Review]
  G --> H{Aceptas}
  H -- sí --> I[Done y fusión]
  H -- no --> E
```

## Cómo llega una mejora a los proyectos

```mermaid
flowchart LR
  P[Proyecto] -- /core:retro --> I[Issue con la etiqueta propuesta]
  I -- /core:promocionar --> T[Tarea y eval en ai-bank]
  T -- pull request a main --> M[Nueva versión]
  M -- actualización automática --> P
```

## Documentación

| Documento | Para qué |
|---|---|
| [README](https://github.com/QudeCode/ai-bank/blob/main/README.md) | Instalar y usar el banco |
| [conventions.md](https://github.com/QudeCode/ai-bank/blob/main/docs/conventions.md) | Reglas para escribir agentes, skills, workflows y evals |
| [comparativa.md](https://github.com/QudeCode/ai-bank/blob/main/docs/comparativa.md) | Contraste con prácticas profesionales |
| [analysis.md](https://github.com/QudeCode/ai-bank/blob/main/docs/analysis.md) | Análisis inicial (histórico) |
| [CHANGELOG](https://github.com/QudeCode/ai-bank/blob/main/CHANGELOG.md) | Qué cambia en cada versión |
