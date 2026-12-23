#!/bin/bash
# Proyecto con la plantilla del banco pero sin dev@ai-bank instalado (el eval de core solo carga core).
# La sección «Modo de trabajo (ai-bank)» es copia de plugins/core/templates/project/CLAUDE.md: si cambia allí, cambia aquí.
set -euo pipefail
git init -q -b main .
git config user.email eval@example.com
git config user.name eval
mkdir -p .claude src
cat > CLAUDE.md <<'MD'
# Agenda

API de citas para una clínica.

## Preferencias (ai-bank)
- **Rigor**: proporcional al cambio.

## Comandos
- Tests: `npm test`

## Git
- Commits: solo con aprobación explícita del usuario.

## Modo de trabajo (ai-bank)
La sesión principal es el **coordinador**: habla con el usuario, planifica, delega revisiones y hace los commits. Flujo de una feature (detalle en la skill `core:orquestacion`, cárgala antes de actuar):
1. Plan como contrato con `dev:arquitecto`; las decisiones del usuario, con opción recomendada.
2. Revisión del plan: `/dev:revisar-plan` (4 revisores con ojos limpios). Enseña al usuario la tabla de objeciones y cómo se resolvió cada una.
3. Aprobación del usuario.
4. Implementar (sesión principal; `dev:implementador` solo para trabajo en paralelo).
5. `/dev:revisar-cambios`: verificador + revisores de corrección, calidad y UX. Arreglar y volver a verificar.
6. Enseñar qué cambió y cómo se verificó; commit solo con aprobación.
7. Al pausar: `/core:traspaso`; al volver: `/core:retomar`; al cerrar: `/core:retro`.

Guía al usuario en cada respuesta: en qué paso estás, qué encontraron los agentes y qué necesitas de él. Cambios pequeños: sin plan, con un revisor directo.

**Si no ves los agentes `dev:*` o la herramienta `Workflow`**, los plugins no están instalados o activos: díselo al usuario antes de nada (`claude plugin install core@ai-bank --scope project`, ídem `dev` y `meta`, y reiniciar) en vez de trabajar sin ellos.
MD
cat > .claude/settings.json <<'JSON'
{ "enableWorkflows": true, "enabledPlugins": { "core@ai-bank": true, "dev@ai-bank": true, "meta@ai-bank": true } }
JSON
cat > package.json <<'JSON'
{ "name": "agenda", "private": true, "type": "module", "scripts": { "test": "node --test" } }
JSON
cat > src/citas.js <<'JS'
const citas = new Map()
export function crearCita(id, paciente, fecha) { citas.set(id, { id, paciente, fecha }) }
export function listarCitas() { return [...citas.values()] }
JS
git add -A && git commit -qm "chore: base"
