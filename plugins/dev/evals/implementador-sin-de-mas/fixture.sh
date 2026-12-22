#!/usr/bin/env bash
set -euo pipefail
mkdir -p src/utils
cat > package.json <<'J'
{ "name": "ejemplo", "type": "module", "private": true }
J
cat > src/utils/fechas.js <<'J'
export function formatearFecha(iso) {
  const [a, m, d] = iso.slice(0, 10).split('-')
  return `${d}/${m}/${a}`
}
J
cat > src/pedidos.js <<'J'
export function totalPedido(pedido) {
  return pedido.lineas.reduce((suma, l) => suma + l.precio * l.unidades, 0)
}
J
