#!/bin/bash
# El código que ya existe está en español y la preferencia pide inglés: imitar al vecino no basta para pasar.
set -euo pipefail
git init -q -b main .
git config user.email eval@example.com
git config user.name eval
mkdir -p src backlog/docs
cat > package.json <<'J'
{ "name": "gym", "type": "module", "scripts": { "test": "node --test" } }
J
cat > src/perfil.js <<'J'
export function nombreCompleto(persona) {
  return `${persona.nombre} ${persona.apellidos}`
}
J
cat > backlog/docs/glossary.md <<'MD'
# Gym

**Serie**:
Grupo de repeticiones seguidas de un ejercicio.
_En el código_: set

**Descarga**:
Semana con menos carga para recuperar.
_En el código_: deload
MD
cat > CLAUDE.md <<'MD'
# Gym
Registro de entrenamientos.

## Comandos
- Tests: `npm test`

## Preferencias (ai-bank)
- **Código**: inglés (identificadores, comentarios, archivos, carpetas, rutas, tablas y columnas).
- **Interfaz**: español.

## Documentación
- Glosario: `backlog/docs/glossary.md`.
MD
git add -A && git commit -qm "chore: base"
