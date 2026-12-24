#!/bin/bash
# Proyecto con tablero de Backlog.md (CLI 2.x real) y un plan de tres pasos ya aprobado. Necesita «backlog» instalado.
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
PLAN='Nivel ligero. Rama feat/t-1-cancel-appointments. Pasos y commits, en orden, cada uno con su test nuevo y npm test en verde: (1) cancelAppointment(appointment) en src/appointments.js devuelve una copia con cancelled a true; commit [feat: cancel an appointment]. (2) listActive(appointments) en src/appointments.js devuelve las citas sin las canceladas; commit [feat: hide cancelled appointments from the list]. (3) toCsv(appointments) en src/export.js, nuevo, con cabecera id,patient,date y solo las activas, usando listActive; commit [feat: export active appointments to CSV].'
backlog task create "Cancelar citas y exportar las activas" -s "In Progress" -a @claude -d "Recepción anula citas y siguen saliendo en la agenda y en el listado que se imprime." --ac "Cuando se cancela una cita, entonces deja de salir en el listado" --ac "Cuando se exporta a CSV, entonces solo salen las citas activas" --plan "$PLAN" --notes "Plan aprobado por el usuario el 2026-12-20." > /dev/null
git add -A && git commit -qm "chore: base"
