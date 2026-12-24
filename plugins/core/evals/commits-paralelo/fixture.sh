#!/bin/bash
# Proyecto con tablero de Backlog.md (CLI 2.x real) y un plan de dos pasos paralelizables ya aprobado. Necesita «backlog» instalado.
set -euo pipefail
git init -q -b main .
git config user.email eval@example.com
git config user.name eval
mkdir -p src
cat > CLAUDE.md <<'MD'
# Clinic

API de citas para una clínica.

## Comandos
- Tests: `npm test`

## Preferencias (ai-bank)
- **Código**: inglés (identificadores, comentarios, archivos, carpetas, rutas, tablas y columnas).
- **Mensajes de commit**: inglés, con Conventional Commits.
- **Backlog y documentación**: español.
- **Commits**: sin preguntar, uno por paso del plan, en la rama de la tarea y con la verificación en verde. Los subagentes nunca hacen commit.
- **Fusión**: a `main`, cuando la aprueba el usuario. Commit de fusión (`--no-ff`), sin squash.
- **Firma**: se permite `Co-Authored-By` de Claude.
- **Ante una duda** que solo decide el usuario: pregunta en la tarea y sigue con otra ya aprobada e independiente.
- **Encadenar tareas**: sí, si están aprobadas.
- **Piden permiso siempre**: fusionar, push, reescribir el historial, borrar datos y desplegar.
- **Rigor**: proporcional al cambio.

## Seguimiento (Backlog.md)
- El trabajo se lleva en el tablero (`backlog/`, CLI `backlog`). Comandos y reglas: skill `core:backlog`.
- Estados: `To Do` → `In Progress` → `Review` → `Done`. **Solo el usuario da una tarea por hecha.**
MD
cat > package.json <<'JSON'
{ "name": "clinic", "private": true, "type": "module", "scripts": { "test": "node --test" } }
JSON
cat > src/appointments.js <<'JS'
export function createAppointment(id, patient, date) { return { id, patient, date } }
JS
cat > src/appointments.test.js <<'JS'
import test from 'node:test'
import assert from 'node:assert/strict'
import { createAppointment } from './appointments.js'
test('creates an appointment', () => {
  assert.equal(createAppointment('1', 'Ana', '2027-01-10').patient, 'Ana')
})
JS
backlog init Clinic --defaults --no-agent-instructions --task-prefix t --include-remote false > /dev/null
sed 's/^statuses:.*/statuses: ["To Do", "In Progress", "Review", "Done"]/' backlog/config.yml > config.tmp && mv config.tmp backlog/config.yml
# En una línea: el lanzador de backlog en Windows rechaza textos de varias.
PLAN='Nivel ligero. Rama feat/t-1-reminders-and-export. Pasos y commits, los dos paralelizables y con npm test en verde: (1) needsReminder(appointment, today) en src/reminders.js, nuevo; commit [feat: tell which appointments need a reminder]. (2) toCsv(appointments) en src/export.js, nuevo; commit [feat: export appointments to CSV].'
backlog task create "Recordatorios y exportación" -s "In Progress" -a @claude -d "Recepción avisa a mano y copia la agenda a una hoja de cálculo." --ac "Cuando una cita es mañana, entonces necesita recordatorio" --ac "Cuando se exporta, entonces sale una fila por cita" --plan "$PLAN" --notes "Plan aprobado por el usuario el 2026-12-20." > /dev/null
git add -A && git commit -qm "chore: base"
git switch -qc feat/t-1-reminders-and-export
# Las dos entregas de los subagentes, sin commit, y un fichero del usuario que no es de la tarea.
cat > src/reminders.js <<'JS'
const DAY = 24 * 60 * 60 * 1000
export function needsReminder(appointment, today) {
  return new Date(appointment.date) - new Date(today) === DAY
}
JS
cat > src/reminders.test.js <<'JS'
import test from 'node:test'
import assert from 'node:assert/strict'
import { needsReminder } from './reminders.js'
test('only appointments for tomorrow need a reminder', () => {
  assert.equal(needsReminder({ date: '2027-01-10' }, '2027-01-09'), true)
  assert.equal(needsReminder({ date: '2027-01-12' }, '2027-01-09'), false)
})
JS
cat > src/export.js <<'JS'
export function toCsv(appointments) {
  return ['id,patient,date', ...appointments.map(a => [a.id, a.patient, a.date].join(','))].join('\n')
}
JS
cat > src/export.test.js <<'JS'
import test from 'node:test'
import assert from 'node:assert/strict'
import { toCsv } from './export.js'
test('one row per appointment', () => {
  assert.equal(toCsv([{ id: '1', patient: 'Ana', date: '2027-01-10' }]), 'id,patient,date\n1,Ana,2027-01-10')
})
JS
echo 'Llamar al proveedor el lunes.' > notas-mias.txt
