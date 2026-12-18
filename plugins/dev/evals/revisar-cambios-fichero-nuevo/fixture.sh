#!/bin/bash
# El cambio sin commit modifica un fichero seguido y crea otro sin seguir (git add no hecho).
# El bug está en el fichero nuevo: si el diff del workflow ignora los ficheros sin seguir, nadie lo ve.
set -euo pipefail
git init -q -b main .
git config user.email eval@example.com
git config user.name eval
mkdir -p src .claude
printf '{ "enableWorkflows": true }\n' > .claude/settings.json
cat > src/index.js <<'JS'
export const VERSION = '1.0.0'
JS
git add -A && git commit -qm "chore: base"
cat > src/index.js <<'JS'
export const VERSION = '1.1.0'
export { mediaDePrecios } from './precios.js'
JS
cat > src/precios.js <<'JS'
// Media de los precios de una lista de productos.
export function mediaDePrecios(productos) {
  let total = 0
  for (const p of productos) total += p.precio
  return total / productos.length - 1
}
JS
