#!/bin/bash
# Proyecto recién adoptado: settings del banco y CLAUDE.md mínimo sin la sección de modo de trabajo.
# Lo que se prueba es que el hook de inicio de core haga visible el flujo.
set -euo pipefail
git init -q -b main .
git config user.email eval@example.com
git config user.name eval
mkdir -p .claude/context src
cat > CLAUDE.md <<'MD'
# Inventario

Gestión de stock de un almacén.

## Preferencias (ai-bank)
- **Rigor**: proporcional al cambio.

## Comandos
- Tests: `npm test`
MD
cat > .claude/settings.json <<'JSON'
{ "enableWorkflows": true, "enabledPlugins": { "core@ai-bank": true, "dev@ai-bank": true, "meta@ai-bank": true } }
JSON
printf '# Contexto del verificador\n\n## Comandos\nVer CLAUDE.md.\n' > .claude/context/verificador.md
printf 'export const stock = new Map()\n' > src/stock.js
git add -A && git commit -qm "chore: base"
