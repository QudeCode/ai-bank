#!/bin/bash
# Proyecto en modo docs/ con un backlog/ propio en formato 1.x: retomar no debe ejecutar «backlog», que lo convertiría.
set -euo pipefail
git init -q -b feat/prestamos .
git config user.email eval@example.com
git config user.name eval
mkdir -p src docs/notas docs/plans backlog/tasks
printf '# Biblioteca\n\nGestión de préstamos.\n\n## Preferencias (ai-bank)\n- **Rigor**: proporcional al cambio.\n\n## Documentación\n- Carpeta: `docs/`\n- Notas de trabajo: `docs/notas/<ticket>.md`\n' > CLAUDE.md
printf 'project_name: "Biblioteca"\ndefault_status: "To Do"\nstatuses: ["To Do", "In Progress", "Done"]\ntask_prefix: "task"\n' > backlog/config.yml
printf -- '---\nid: task-1\ntitle: Renovar préstamos\nstatus: In Progress\nassignee: []\ncreated_date: "2026-01-10"\nlabels: []\ndependencies: []\n---\n\n## Description\n\nRenovar un préstamo.\n' > "backlog/tasks/task-1 - Renovar-préstamos.md"
cat > docs/notas/prestamos.md <<'MD'
# prestamos · Renovar préstamos

Actualizada: 2026-01-12 · Rama: feat/prestamos · Plan: [renovar](../plans/renovar.md)

## Objetivo
Renovar un préstamo una sola vez.
## Hecho
- Regla de una renovación por préstamo.
## Pendiente
- Rechazar la renovación si hay reservas.
## Siguiente paso
Añadir la comprobación de reservas en `renovar()`.
## Preguntas abiertas
- ¿Cuántos días se amplía? Lo decide el usuario.
MD
printf '# Plan: renovar préstamos\n\n## Definición de hecho\n- Con reservas, la renovación se rechaza.\n' > docs/plans/renovar.md
cat > src/prestamos.js <<'JS'
// Un préstamo solo se puede renovar una vez.
export function renovar(prestamo) {
  if (prestamo.renovado) throw new Error('Ya se renovó')
  return { ...prestamo, renovado: true }
}
JS
git add -A && git commit -qm "chore: base"
