#!/bin/bash
# El contexto del verificador da un comando de tests que ya no existe (se pasó de jest a vitest):
# la auditoría debe marcarlo como falso con la evidencia de package.json.
set -euo pipefail
git init -q -b main .
git config user.email eval@example.com
git config user.name eval
mkdir -p .claude/context src
cat > CLAUDE.md <<'MD'
# Pagos

## Comandos
- Tests: `npm test`
MD
cat > .claude/settings.json <<'JSON'
{ "enableWorkflows": true, "enabledPlugins": { "dev@ai-bank": true, "meta@ai-bank": true } }
JSON
cat > .claude/context/verificador.md <<'MD'
# Contexto del verificador

## Comandos
- Tests unitarios: `npx jest --runInBand` (configuración en jest.config.js).

## Gotchas
MD
cat > package.json <<'JSON'
{ "name": "pagos", "private": true, "type": "module",
  "scripts": { "test": "vitest run" }, "devDependencies": { "vitest": "^2.1.0" } }
JSON
printf 'export const cobrar = importe => importe > 0\n' > src/pagos.js
git add -A && git commit -qm "chore: migrar tests a vitest"
