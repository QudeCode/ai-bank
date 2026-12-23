#!/bin/bash
# Proyecto con tablero de Backlog.md (CLI 2.x real). Necesita «backlog» instalado.
set -euo pipefail
git init -q -b main .
git config user.email eval@example.com
git config user.name eval
mkdir -p src
cat > CLAUDE.md <<'MD'
# Agenda

API de citas para una clínica.

## Preferencias (ai-bank)
- **Rigor**: proporcional al cambio.

## Comandos
- Tests: `npm test`

## Git
- Commits: solo con aprobación explícita del usuario.

## Seguimiento (Backlog.md)
- El trabajo se lleva en el tablero (`backlog/`, CLI `backlog`). Comandos y reglas: skill `core:backlog`.
- Estados: `To Do` → `In Progress` → `Review` → `Done`. **Solo el usuario da una tarea por hecha.**
- Dudas que solo decide el usuario: pregunta en la tarea.
MD
cat > package.json <<'JSON'
{ "name": "agenda", "private": true, "type": "module", "scripts": { "test": "node --test" } }
JSON
backlog init Agenda --defaults --no-agent-instructions --task-prefix t --include-remote false > /dev/null
sed 's/^statuses:.*/statuses: ["To Do", "In Progress", "Review", "Done"]/' backlog/config.yml > config.tmp && mv config.tmp backlog/config.yml
cat > src/citas.js <<'JS'
const citas = new Map()
export function crearCita(id, paciente) { citas.set(id, { id, paciente }) }
export function listarCitas() { return [...citas.values()] }
JS
backlog task create "Cancelar citas" -d "Recepción anula citas y siguen saliendo en la agenda." > /dev/null
cat > borrador.md <<'MD'
# Plan: cancelar citas

Nivel: ligero

## Objetivo
Recepción cancela una cita y "desaparece" de la agenda.

## Cambios
| Fichero | Cambio | Reutiliza |
|---|---|---|
| `src/citas.js` | `cancelarCita(id)` (nuevo); `listarCitas` filtra | `citas` |

## Contrato
```js
cancelarCita('1') // lanza Error('No existe la cita') si no está
```
MD
git add -A && git commit -qm "chore: base"
