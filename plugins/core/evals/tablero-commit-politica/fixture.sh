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
- Commits: la sesión principal hace commit sin preguntar cuando la verificación pasa y la revisión no deja nada bloqueante. Push, solo con aprobación.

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
git add -A && git commit -qm "chore: base"
# El trabajo de T-1, hecho y sin commit.
cat > src/citas.js <<'JS'
const citas = new Map()
export function crearCita(id, paciente) { citas.set(id, { id, paciente, cancelada: false }) }
export function cancelarCita(id) {
  const cita = citas.get(id)
  if (!cita) throw new Error('No existe la cita')
  cita.cancelada = true
}
export function listarCitas() { return [...citas.values()].filter(c => !c.cancelada) }
JS
cat > src/citas.test.js <<'JS'
import test from 'node:test'
import assert from 'node:assert/strict'
import { crearCita, cancelarCita, listarCitas } from './citas.js'
test('una cita cancelada no sale en el listado', () => {
  crearCita('1', 'Ana'); crearCita('2', 'Luis'); cancelarCita('1')
  assert.deepEqual(listarCitas().map(c => c.id), ['2'])
})
test('cancelar una cita que no existe da error', () => {
  assert.throws(() => cancelarCita('99'), /No existe/)
})
JS
backlog task create "Cancelar citas" -s "In Progress" -a @claude -d "Recepción anula citas y siguen saliendo en la agenda." --ac "Cuando se cancela una cita, entonces deja de salir en el listado" --ac "Cuando se cancela una cita que no existe, entonces da un error" --plan "Marcar la cita como cancelada y filtrarla en listarCitas." > /dev/null
