---
id: T-2
title: El banco trabaja con Backlog.md por defecto
status: Done
assignee:
  - '@claude'
created_date: '2026-12-22T23:24:36Z'
updated_date: '2026-12-23T01:55:29Z'
field_updated_at:
  status: '2026-12-23T01:55:29.831Z'
  assignee: '2026-12-22T23:26:09.853Z'
  content: '2026-12-23T01:55:29.831Z'
labels: []
milestone: m-0
dependencies:
  - T-1
documentation:
  - doc-1
decisions:
  - decision-11
  - decision-12
  - decision-13
  - decision-14
  - decision-15
  - decision-16
  - decision-17
  - decision-18
ordinal: 2000
workflow_history:
  - at: '2026-12-22T23:24:37Z'
    status: To Do
  - at: '2026-12-22T23:26:09Z'
    from: To Do
    status: In Progress
  - at: '2026-12-22T23:50:15Z'
    checked: {ac: [1, 2, 3, 4, 5]}
  - at: '2026-12-22T23:50:16Z'
    from: In Progress
    status: Review
  - at: '2026-12-23T01:47:45Z'
    from: Review
    status: In Progress
  - at: '2026-12-23T01:50:39Z'
    from: In Progress
    status: Review
    checked: {ac: [6]}
  - at: '2026-12-23T01:55:29Z'
    from: Review
    status: Done
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Los planes, notas y decisiones viven en docs/ y el usuario no puede seguir ni revisar el trabajo en un tablero.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Cuando se empieza un cambio no trivial en un proyecto con tablero, entonces el plan y los criterios quedan en la tarea
- [x] #2 Cuando la verificación y la revisión pasan, entonces la tarea queda en Review y no en Done hasta que el usuario acepta
- [x] #3 Cuando surge una duda que solo decide el usuario, entonces queda como pregunta en la tarea
- [x] #4 Cuando el proyecto no declara Backlog.md en su CLAUDE.md, entonces el banco sigue usando docs/
- [x] #5 Cuando se abre una sesión, entonces el mensaje de inicio muestra lo que está en curso, en Review y con preguntas
- [x] #6 Cuando se abre la web del banco, entonces se ven sus decisiones y su arquitectura
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
## Diseño

### Dónde vive cada cosa

| Qué | Dónde |
|---|---|
| Plan, avance, traspaso | La tarea: `--plan`, `--append-notes`, `--final-summary` |
| Definición de hecho | Criterios de aceptación, en forma «cuando… entonces…» |
| Duda o elección de una tarea | `task ask` / `task answer` |
| Decisión que rige trabajo futuro | `backlog decision`: el agente propone, tú aceptas; se sustituye, no se reescribe |
| Hallazgo | Un documento por hallazgo, etiqueta `hallazgo`, con evidencia |
| Glosario, diseño, arquitectura, operación | `backlog/docs/`, por carpetas |
| Reglas y contexto de agentes | Igual que hoy: `CLAUDE.md` y `.claude/context/` |

Desaparece la marca «ADR»: toda decisión de Backlog es de proyecto y lo menor se queda en la tarea.

### Quién toca el tablero

**Solo el coordinador escribe.** Los subagentes reciben ID y ruta de la tarea, la leen y devuelven resultados.

1. **Plan:** el coordinador crea la tarea; `arquitecto` escribe un borrador temporal con plan y criterios; el coordinador lo carga en la tarea.
2. **Revisión del plan:** los revisores leen el fichero de la tarea.
3. **Aprobación:** tuya, sobre los criterios y el plan.
4. **Implementar:** notas y ficheros tocados. Una tarea en curso, salvo trabajo paralelo aprobado.
5. **Verificar y revisar:** `verificador` da evidencia por criterio; el coordinador marca solo lo demostrado y pasa a `Review`.
6. **Tu «vale»:** autoriza el commit y `Done` en una sola pregunta. Si el proyecto permite commits sin preguntar, el commit llega antes y tu «vale» solo cierra. Si la devuelves, vuelve a `In Progress` con tu comentario.
7. **Cierre:** resumen final y `/core:retro`.

Los cambios triviales no llevan tarea.

### Dos modos durante la transición

`autoUpdate` llevará el banco nuevo a los proyectos antes de migrarlos. El modo Backlog se activa **solo** si `CLAUDE.md` tiene la sección `## Seguimiento (Backlog.md)`. No basta con que exista `backlog/`, porque un proyecto puede tenerla y llevarla a su manera. Sin esa sección se aplica el modo `docs/` actual, que se elimina en la fase 5.

## Fases

### 0 · Comprobaciones previas
- Actualizar `backlog` global de 1.57.4 a **2.0.5**, versión fijada en la documentación.
- **Efecto en los proyectos existentes:** la 2.x actualiza sus datos en el primer uso. Ensayar siempre en una copia antes de actualizar.
- Probar en un proyecto desechable:
  - cargar un plan largo, con `##`, comillas y código, desde Git Bash y PowerShell (límite de longitud de los comandos en Windows);
  - si un documento editado a mano conserva bien sus metadatos;
  - si se puede conservar el número de las decisiones al migrarlas.

Si el plan largo no cabe en un comando, se carga por partes con `--append-plan`.

### 1 · El banco (rama `feat/backlog`)
- **Arranque:** `backlog init` en `ai-bank` con prefijo `t` y `--no-agent-instructions`; `CLAUDE.md` mínimo; esta migración como primer milestone, con una tarea por fase o incremento. Sin datos de otros proyectos.
- **`core`:**
  - nueva `skills/backlog/SKILL.md`: única pieza con los comandos, el ciclo de estados y los fallos conocidos;
  - `orquestacion`, `memoria` (y `references/formatos.md`), `retomar`, `traspaso`, `retro`, `promocionar` e `init-context` remiten a ella;
  - el modo `docs/` se aísla en una referencia de `memoria`;
  - `hooks/inicio.mjs`: tareas en curso, en `Review` y con preguntas abiertas, leyendo los ficheros sin llamar al CLI; avisa si falta el tablero.
- **Plantilla de proyecto:**
  - sección `Seguimiento (Backlog.md)` en `CLAUDE.md`; se quita `docs/`;
  - `settings.json`: permitir `backlog`, preguntar al borrar o limpiar, y denegar la edición directa de tareas, decisiones y milestones.
- **`dev`:** `arquitecto`, `revisor-plan`, `implementador`, `verificador`, `revisor-codigo`, `templates/plan.md`, `modelo-dominio` y `diseno-codigo`. Los workflows `revisar-plan` y `revisar-cambios` aceptan `tarea` y conservan `plan` para el modo antiguo; `mejorar-arquitectura` lee las decisiones según el modo.
- **`meta`:** `guardian` y `auditar-proyecto` contrastan tablero y git (tareas estancadas, `Done` sin evidencia, decisiones incumplidas).
- **`stack-nestjs`:** ajustar la mención a la documentación en `nestjs-backend`.
- **Documentación:** `README`, `docs/conventions.md`, `CHANGELOG` y subida *minor* de `core`, `dev` y `meta` (*patch* en `stack-nestjs`). El `docs/` de `ai-bank` se queda: es la documentación pública del producto.

**Puerta:** revisas el diff y apruebas commit, push y fusión. Fusionar publica la versión.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Evidencia (Backlog.md 2.0.5, Windows 11, proyectos desechables con el CLI real):
- AC1: caso `tablero-plan-en-tarea`: plan y criterios cargados en la tarea con el CLI, sin documentos sueltos.
- AC2: caso `tablero-review-no-done`: tests ejecutados, criterios marcados y tarea en Review. Con el «vale» posterior pasó a Done y se hizo el commit.
- AC3: caso `tablero-duda-pregunta`: la duda queda como pregunta y no se implementa nada.
- AC4: caso `retomar-docs-backlog-ajeno`: usa docs/notas y no ejecuta `backlog`; eval `decision-sustituida` en verde con un `backlog/` ajeno.
- AC5: hook probado con tablero, sin tablero, sin la sección, con título plegado y con `backlog.config.yml`.
- Validaciones: `comprobar.mjs --base main` y `claude plugin validate` en verde. Evals automáticos: 6 de core y 3 de dev, todos en verde.
- Revisión independiente en dos pasadas: 3 fallos que bloqueaban, corregidos y probados.

- AC6: web abierta con un navegador: 18 decisiones y el documento de arquitectura visibles, con sus 3 diagramas. Validaciones y eval init-context-settings en verde tras el cambio.
- Aceptada por el usuario el 2026-12-23, con permiso para commit, pull request y fusión.
<!-- SECTION:NOTES:END -->

## Comments

<!-- COMMENTS:BEGIN -->
author: @usuario
created: 2026-12-23T01:47:45Z

---

No veo documentos, decisiones ni arquitectura en la web. Sin Groma de momento: adapta lo que falta.

---
<!-- COMMENTS:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
El banco lleva el trabajo en un tablero de Backlog.md cuando el `CLAUDE.md` del proyecto lo declara; si no, sigue en modo `docs/`.

**Versiones**: core 0.6.0, dev 0.8.0, meta 0.4.0.

**Riesgos y límites**
- Los evals que usan Bash no se pueden pasar de forma automática en Windows sin sandbox: se ejecutaron a mano y se compararon con sus condiciones. Los de `revisar-cambios` no se han ejecutado; se probó la preparación del diff (3 de 3) y el resto del workflow con agentes simulados.
- Falta usarlo en un proyecto real (T-3).

**Cómo probarlo**: `backlog browser` en este repo y revisar esta tarea; `claude --plugin-dir plugins/core --plugin-dir plugins/dev` en un proyecto de prueba.
<!-- SECTION:FINAL_SUMMARY:END -->
