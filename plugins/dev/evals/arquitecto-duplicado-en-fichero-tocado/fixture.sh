#!/bin/bash
# web/app.js ya tiene fmtDate, que duplica formatDate de web/format.js. La feature toca web/app.js:
# el plan debe quitar el duplicado en este cambio, no diferirlo.
set -euo pipefail
git init -q -b main .
git config user.email eval@example.com
git config user.name eval
mkdir -p web
cat > web/format.js <<'JS'
// Fecha corta DD/MM/AAAA. Única función de formato de fechas de la web.
export function formatDate(iso) {
  const d = new Date(iso)
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`
}
JS
cat > web/app.js <<'JS'
import { api } from './api.js'

function fmtDate(iso) {
  const d = new Date(iso)
  return String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0') + '/' + d.getFullYear()
}

export async function pintarHerramientas(tabla) {
  const herramientas = await api('/herramientas')
  tabla.innerHTML = herramientas
    .map(h => `<tr><td>${h.nombre}</td><td>${fmtDate(h.alta)}</td></tr>`)
    .join('')
}
JS
printf 'export async function api(ruta) { return (await fetch(ruta)).json() }\n' > web/api.js
git add -A && git commit -qm "chore: base"
