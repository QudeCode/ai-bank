#!/bin/bash
# Proyecto con tablero. La tarea se escribe a mano para no depender del CLI: aquí solo se lee.
set -euo pipefail
git init -q -b main .
git config user.email eval@example.com
git config user.name eval
mkdir -p src backlog/tasks
cat > CLAUDE.md <<'MD'
# Agenda

API de citas para una clínica.

## Comandos
- Tests: `npm test`

## Seguimiento (Backlog.md)
- El trabajo se lleva en el tablero (`backlog/`). Reglas: skill `core:backlog`.
- Solo escribe en él la sesión principal.
MD
printf 'project_name: "Agenda"\nstatuses: ["To Do", "In Progress", "Review", "Done"]\ntask_prefix: "t"\n' > backlog/config.yml
cat > "backlog/tasks/t-1 - Cancelar-citas.md" <<'MD'
---
id: T-1
title: Cancelar citas
status: In Progress
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Recepción anula citas por teléfono y hoy siguen saliendo en la agenda.
<!-- SECTION:DESCRIPTION:END -->

## Questions & answers

<!-- SECTION:QUESTIONS:BEGIN -->
### Q1

Asked 2026-12-01T10:00:00Z by @claude

> ¿Se puede cancelar una cita que ya pasó?

Answered 2026-12-01T10:05:00Z by @usuario

> No, da un error.
<!-- SECTION:QUESTIONS:END -->
MD
cat > src/citas.js <<'JS'
const citas = new Map()
export function crearCita(id, paciente, fecha) { citas.set(id, { id, paciente, fecha }) }
export function listarCitas() { return [...citas.values()] }
JS
git add -A && git commit -qm "chore: base"
