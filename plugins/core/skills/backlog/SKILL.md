---
name: backlog
description: Cómo se lleva el trabajo en el tablero de Backlog.md — crear y dividir tareas, cargar el plan y los criterios de aceptación, preguntar al usuario, marcar evidencia, pasar a Review y cerrar, registrar decisiones y hallazgos. Úsala antes de crear, planificar, actualizar o cerrar una tarea, al registrar una duda o una decisión, y cuando el usuario pregunte qué hay pendiente o por dónde vamos. Solo en proyectos cuyo CLAUDE.md tiene la sección «Seguimiento (Backlog.md)».
---

# Tablero de Backlog.md

El tablero (`backlog/`, Markdown en git) es donde el usuario ve el progreso y revisa el trabajo. Si algo no está en la tarea, para él no ha pasado.

**Cuándo aplica.** Solo si el `CLAUDE.md` del proyecto tiene la sección «Seguimiento (Backlog.md)». Que exista `backlog/` no basta: sin la sección, el proyecto sigue en modo `docs/` ([modo-docs](../memoria/references/modo-docs.md)).

**Quién escribe.** Solo el coordinador (la sesión principal). Los subagentes reciben el ID y la ruta de la tarea, la leen y devuelven resultados.

## Ejecutar el CLI

- Lecturas y textos de una línea: `backlog …` con la herramienta Bash.
- Textos con varias líneas, comillas o código: escríbelos en un fichero temporal y pásalos con el envoltorio, que evita los problemas de comillas y de los lanzadores de Windows:

  ```bash
  node "${CLAUDE_PLUGIN_ROOT}/scripts/backlog.mjs" task edit T-1 --plan "@file:<ruta>"
  ```

  Acepta cualquier comando de `backlog`, y `@file:` en cualquier argumento. Crea el fichero con la herramienta Write, fuera del repo (scratchpad), no con un heredoc.
- **Un comando por llamada**, sin `&&`, variables ni `$(…)`: si no, el permiso concedido a `backlog` no lo reconoce y pide confirmación o se deniega.
- Las tareas, decisiones y milestones **solo se cambian con el CLI**; los ficheros se pueden leer. En `backlog/docs/` se puede editar el cuerpo a mano, no la cabecera.
- Para lo que no esté aquí: `backlog <comando> --help`. No sigas `backlog agent-instructions` donde contradiga esta skill.

## Qué es una tarea

- **Idioma**: el de la línea «Backlog y documentación» de «Preferencias (ai-bank)» en el `CLAUDE.md`, en títulos (dan nombre al fichero) y contenido, también en decisiones y documentos. Los ejemplos de esta skill están en español; no los imites en un proyecto en inglés. Sin esa línea, el idioma que ya use el tablero.
- **Un incremento que el usuario puede probar y revisar de una vez.** Lo grande se divide en subtareas (`-p <id>`) con sus dependencias (`--dep`). Las fases son milestones (`-m`).
- Lleva tarea todo lo que necesite plan, decisiones o revisión. No la llevan las preguntas, la exploración ni los cambios triviales.
- Busca antes de crear: `backlog search "<tema>"`.
- **Descripción**: por qué hace falta. **Criterios de aceptación**: qué será cierto al acabar, en una línea, observables y con forma «Cuando …, entonces …».
- Todo lo imprescindible va como **criterio de aceptación**, también «los tests pasan» si importa: `Done` se bloquea con criterios abiertos, pero no con la Definition of Done abierta.

```bash
backlog task create "Cancelar citas" -d "Recepción anula citas por teléfono y hoy siguen saliendo en la agenda." \
  --ac "Cuando se cancela una cita, entonces deja de salir en el listado" \
  --ac "Cuando se cancela una cita ya pasada, entonces se rechaza con un error"
```

## Ciclo

`To Do` → `In Progress` → `Review` → `Done`

| Momento | Qué haces |
|---|---|
| Empezar | `backlog task edit T-1 -s "In Progress" -a @claude`. Una sola en curso, salvo trabajo en paralelo aprobado |
| Plan | Carga el plan (`--plan`) y los criterios (`--acceptance-criteria "…"` por cada uno: sustituye la lista). Su ruta: `backlog task view T-1 --json` → `task.path` |
| Plan aprobado | `--append-notes "Plan aprobado por el usuario el AAAA-MM-DD"`. Sin aprobación no se implementa. Después, la rama de la tarea |
| Implementar | Al acabar cada paso, `--append-notes` con lo hecho y `--add-modified-file <ruta>` por fichero, y su commit con todo dentro |
| Verificar | `--check-ac N` **solo con evidencia** (comando y resultado, o comportamiento observado). La evidencia va a las notas |
| Entregar | `--final-summary` (qué cambió, cómo se verificó, riesgos, cómo probarlo) y `-s Review` |
| El usuario acepta | `-s Done`, su commit en la rama y, si también aprobó la fusión, fusionar |
| El usuario devuelve | `--comment "<lo que pidió>" --comment-author @usuario`, desmarca los criterios afectados (`--uncheck-ac N`) y `-s "In Progress"` |

- **`Done` es del usuario.** Pasa a `Done` cuando él acepta el trabajo en `Review`, o cuando mueve la tarjeta. Nunca antes, aunque todo esté en verde, y nunca con `--force` por tu cuenta.
- En `Review`, pregunta a la vez por la aceptación y la fusión: un «vale» autoriza **las dos cosas**. Los commits ya están hechos, uno por paso; cómo se guardan y se fusionan, en `core:orquestacion` («Rama y commits»).
- Las tareas terminadas se quedan en el tablero. `backlog cleanup` y borrar, solo si el usuario lo pide.

## Dudas que solo decide el usuario

1. Déjala en la tarea, autocontenida, con opciones y tu recomendación: `backlog task ask T-1 "…" --author @claude`. El usuario la ve en «Waiting for you».
2. Si está presente, házsela también en el chat y registra la respuesta: `backlog task answer T-1 1 "…" --author @usuario`.
3. Si no responde, **no la decidas tú**: sigue con otra tarea **ya aprobada** que no dependa de la respuesta (`backlog task flow --json`). Si no hay ninguna, para y dilo.

Al empezar o retomar: `backlog task list --needs-feedback` y lee si hay respuestas nuevas. Lo que está listo para empezar: `backlog task flow --json`. Un proyecto puede tener otra política de autonomía: manda la suya.

## Decisiones, hallazgos y documentos

- **Elección de una sola tarea**: se queda en sus preguntas y respuestas.
- **Decisión que rige trabajo futuro**: `backlog decision create "…" --context "…" --decision "…" --alternatives "…" --consequences "…"`. Nace `proposed`; `backlog decision accept <id>` solo cuando el usuario la acepta. Enlázala con `--add-decision`.
- **Cambiar de criterio**, en dos tiempos:
  1. propón la nueva con `decision create` y di en su contexto a cuál sustituiría («Sustituiría a decision-3»). La anterior sigue vigente;
  2. solo tras el «sí» del usuario: `backlog decision accept <nueva>` y `backlog decision supersede <anterior> --with <nueva>`.
- **Hallazgo**: `backlog doc create "<qué se verificó>" -p hallazgos -l hallazgo -c "@file:<ruta>"` (con el envoltorio).
- **Glosario, diseño, arquitectura, operación**: documentos en `backlog/docs/<carpeta>/`, enlazados a la tarea con `--add-doc`.
- **Documento o hallazgo superado**: `backlog doc archive <id>`.
- **Origen externo** (issue, ticket): `--ref <URL>` al crear la tarea.

Cuándo registrar cada cosa y qué debe contener: `core:memoria`.

## El usuario

Ve el tablero con `backlog browser` (web, solo en su ordenador) o `backlog board` (terminal). La sección «Arquitectura» de la web pide instalar Groma: el banco no lo usa; la arquitectura está en los documentos. No arranques el tablero tú sin que lo pida. Cuando algo espere su revisión, dile el ID, el título y cómo probarlo.

## Gotchas

- **Los listados en texto (`task`, `doc`, `decision` y `milestone list`, `search`) enseñan 50 elementos** y lo avisan solo en la última línea. No des algo por inexistente sin mirarla: añade `--max-count 500`, o usa `--count` para saber cuántos hay.
- **`backlog task list` lee todas las ramas, pero `task edit` escribe en la abierta.** Una tarea que avanzó en su rama se cambia desde ella; si `-s Done` se queja de criterios sin marcar que ya marcaste, estás en otra: no los vuelvas a marcar.
- `InvalidBatchScriptArg`: el lanzador de Windows rechazó el texto. Nada se guardó: usa el envoltorio con `@file:`.
- `-a` sobre una tarea ya asignada, aunque sea a ti, se rechaza y pide `--take-over`. Asigna solo al empezar y omite `-a` después.
- `decision supersede <id> "Título nuevo"` crea la sustituta ya **aceptada** y anula la anterior en el acto, también con `-s proposed`: no lo uses para proponer.
- `--plan`, `--notes`, `--final-summary` y las listas sin `add` **sustituyen** lo que había. Para añadir: `--append-*` y `--add-*`.
- Versión probada: 2.0.5. La 1.x no tiene `task ask`, y la 2.x convierte los datos de la 1.x en su primer uso (cambia `config.yml` y, si tiene su bloque, `CLAUDE.md`): ese cambio va en un commit aparte.
- `backlog init` añade a `CLAUDE.md` un bloque propio que manda guardar planes y decisiones a su manera: usa siempre `--no-agent-instructions`.
- Diagramas Mermaid en la web: `<br/>` se ve como texto y un `flowchart LR` de más de cinco nodos sale ilegible. Usa etiquetas cortas y `flowchart TB`.
- `npx backlog` instala otro paquete: el bueno es `backlog.md`.
