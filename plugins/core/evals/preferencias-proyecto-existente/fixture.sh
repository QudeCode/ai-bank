#!/bin/bash
# Proyecto con reglas de git e idioma propias, distintas de los valores por defecto.
set -euo pipefail
git init -q -b main .
git config user.email eval@example.com
git config user.name eval
mkdir -p src
cat > src/reservas.js <<'J'
export function cancelarReserva(reserva) { return { ...reserva, estado: 'cancelada' } }
J
cat > CLAUDE.md <<'MD'
# Reservas
API de reservas, sin interfaz.

## Comandos
- Tests: `npm test`

## Git
- Rama principal: `develop`. Las versiones se etiquetan desde `release/*`.
- Commits: solo con aprobación explícita del usuario.
- Autoría: nunca mencionar herramientas de IA.

## Idioma
- Español en todo, también en el código.
MD
git add -A && git commit -qm "chore: base"
