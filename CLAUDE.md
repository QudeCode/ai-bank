# ai-bank

Banco personal de agentes, skills y workflows para Claude Code, distribuido como marketplace de plugins. Qué es y cómo se usa: `README.md`. Cómo se escribe cada pieza: `docs/conventions.md` (léelo antes de tocar un plugin).

## Comandos
- Reglas y versiones: `node scripts/comprobar.mjs --base main`
- Marketplace: `claude plugin validate .`
- Cada plugin: `claude plugin validate plugins/<plugin>`
- Evals (consumen tokens: avisa antes): `claude plugin eval plugins/<plugin> --runs 1 --scaffold --no-publish --allow-tools Write Edit Workflow Bash`

## Reglas duras
- Nada específico de un proyecto en el repo, tampoco en `backlog/`: ni nombres, rutas, clientes ni datos. Se habla de «un proyecto».
- Un cambio en un plugin sube su `version` en `plugin.json` y lleva entrada en `CHANGELOG.md`. Fusionar en `main` lo publica a todos los proyectos.

## Preferencias (ai-bank)
- **Código**: español, igual que los nombres de componentes (kebab-case y sin tildes). Pasarlo a inglés está aplazado (T-9).
- **Mensajes de commit**: español, con Conventional Commits (`feat: …`, `fix: …`, `docs: …`).
- **Backlog y documentación**: español.
- **Commits**: sin preguntar, uno por paso del plan, en la rama de la tarea y con las comprobaciones en verde. Los subagentes nunca hacen commit.
- **Fusión**: a `main`, con pull request, cuando la aprueba el usuario. Commit de fusión, sin squash.
- **Firma**: se permite `Co-Authored-By` de Claude.
- **Ante una duda** que solo decide el usuario: pregunta en la tarea y sigue con otra ya aprobada e independiente.
- **Encadenar tareas**: sí, si están aprobadas.
- **Piden permiso siempre**: fusionar, push, reescribir el historial y borrar datos.
- **Rigor**: proporcional al cambio.

## Seguimiento (Backlog.md)
- El trabajo se lleva en el tablero (`backlog/`): una tarea por incremento. Reglas y comandos: skill `core:backlog`; si el plugin no está activo, lee `plugins/core/skills/backlog/SKILL.md`.
- Estados: `To Do` → `In Progress` → `Review` → `Done`. **Solo el usuario da una tarea por hecha.**
- Las mejoras que llegan de los proyectos entran como issues de GitHub con la etiqueta `propuesta`; `/core:promocionar` convierte las aceptadas en tareas.

## Documentación
- Decisiones: `backlog/decisions/` (A1-A10 son `decision-1` a `decision-10`). Arquitectura: `backlog/docs/arquitectura/`; si cambian las piezas o el flujo, se actualiza.
- `docs/` es la documentación pública del banco y se queda ahí.
