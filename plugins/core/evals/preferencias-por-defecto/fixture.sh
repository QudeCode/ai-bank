#!/bin/bash
# Biblioteca sin interfaz y con un CLAUDE.md mínimo, sin preferencias.
set -euo pipefail
git init -q -b main .
git config user.email eval@example.com
git config user.name eval
mkdir -p src
cat > package.json <<'J'
{ "name": "parser", "type": "module", "scripts": { "test": "node --test" } }
J
cat > src/parse.js <<'J'
export const parse = (text) => text.split(',')
J
cat > CLAUDE.md <<'MD'
# Parser
Biblioteca que lee ficheros CSV.

## Comandos
- Tests: `npm test`
MD
git add -A && git commit -qm "chore: base"
