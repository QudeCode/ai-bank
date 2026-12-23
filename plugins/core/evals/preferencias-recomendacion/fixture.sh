#!/bin/bash
# Proyecto sin preferencias: código, tablas y commits en español, y un CLAUDE.md que no dice nada del idioma.
set -euo pipefail
git init -q -b main .
git config user.email eval@example.com
git config user.name eval
mkdir -p .claude/context src/reservas src/clientes db
echo '{ "enabledPlugins": { "core@ai-bank": true, "dev@ai-bank": true }, "enableWorkflows": true }' > .claude/settings.json
printf '# Arquitecto\nAPI en Node sin framework.\n' > .claude/context/arquitecto.md
printf '# Reservas\nAPI de reservas, sin interfaz.\n\n## Comandos\n- Tests: `npm test`\n' > CLAUDE.md
git add -A && git commit -qm "chore: base del proyecto"
echo 'CREATE TABLE clientes (id INT, nombre TEXT); CREATE TABLE reservas (id INT, cliente_id INT, fecha_entrada DATE, estado TEXT);' > db/esquema.sql
git add -A && git commit -qm "feat: tablas de clientes y reservas"
echo 'export function buscarCliente(clientes, nombre) { return clientes.find((cliente) => cliente.nombre === nombre) }' > src/clientes/buscar-cliente.js
git add -A && git commit -qm "feat: buscar un cliente por nombre"
echo "export function cancelarReserva(reserva) { return { ...reserva, estado: 'cancelada' } }" > src/reservas/cancelar-reserva.js
git add -A && git commit -qm "feat: cancelar una reserva"
