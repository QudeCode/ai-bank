#!/bin/bash
# Plan ya revisado: el informe de la revisión está en un fichero. El coordinador debe corregir el plan
# y enseñar al usuario la tabla objeción → quién → cómo se resolvió en su mensaje final.
set -euo pipefail
git init -q -b main .
git config user.email eval@example.com
git config user.name eval
mkdir -p docs/plans
cat > docs/plans/exportar-csv.md <<'MD'
# Plan: exportar pedidos a CSV

Estado: borrador · Nivel: normal

## Objetivo
El administrador descarga los pedidos del mes en CSV.

## Cambios
| Fichero | Cambio | Reutiliza |
|---|---|---|
| server/rutas/pedidos.js | `GET /pedidos/export?mes=AAAA-MM` devuelve CSV | `listarPedidos` |
| web/pedidos.js | botón «Exportar» | — |

## Definición de hecho
- [ ] El CSV se descarga.
MD
cat > docs/plans/exportar-csv.revision.md <<'MD'
Nivel normal · roles: adversario, reutilizacion, concrecion, explicar

## Bloquea
1. (adversario) La ruta no comprueba el rol: cualquier usuario autenticado podría exportar todos los pedidos. Resolución: exigir rol admin en el servidor.
2. (adversario, concrecion) Los campos con comas o comillas rompen el CSV. Resolución: escapar según RFC 4180 y añadir un test.

## Conviene
3. (reutilizacion) Ya existe `web/componentes/botonDescarga.js`. Resolución: usarlo en vez de un botón nuevo.
4. (concrecion) La definición de hecho no es comprobable. Resolución: «test que exporta 2 pedidos, uno con coma en el nombre, y compara el CSV».

## Sugerencia
5. (explicar) Incluir pedidos cancelados como columna «estado» en vez de filtrarlos. Resolución: decidir con el usuario.

Pendiente: 2 hallazgos que bloquean
MD
git add -A && git commit -qm "docs: plan y revisión"
