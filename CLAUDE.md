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

## Git
- Rama principal: `main`. Se trabaja en ramas y se fusiona con pull request.
- Commits y push: solo con aprobación explícita del usuario.
- Formato: Conventional Commits en español (`feat: …`, `fix: …`, `docs: …`).

## Seguimiento (Backlog.md)
- El trabajo se lleva en el tablero (`backlog/`): una tarea por incremento. Reglas y comandos: skill `core:backlog`; si el plugin no está activo, lee `plugins/core/skills/backlog/SKILL.md`.
- Estados: `To Do` → `In Progress` → `Review` → `Done`. **Solo el usuario da una tarea por hecha.**
- Las mejoras que llegan de los proyectos entran como issues de GitHub con la etiqueta `propuesta`; `/core:promocionar` convierte las aceptadas en tareas.

## Documentación
- Decisiones: `backlog/decisions/` (A1-A10 son `decision-1` a `decision-10`). Arquitectura: `backlog/docs/arquitectura/`; si cambian las piezas o el flujo, se actualiza.
- `docs/` es la documentación pública del banco y se queda ahí.

## Idioma
Español en todo. Nombres de componentes en kebab-case y sin tildes.
