---
name: preferencias
description: Pregunta al usuario cómo quiere trabajar en un proyecto — idiomas (código, commits, backlog, interfaz), commits y ramas, autonomía y rigor de revisión — y lo guarda en la sección «Preferencias (ai-bank)» de su CLAUDE.md. Úsala al adoptar el banco (la llama core:init-context) y cuando el usuario quiera ver o cambiar una de esas preferencias («los commits en español», «no me preguntes en cada commit», «gasta menos en revisiones»). No hace falta para aplicarlas en el trabajo diario: ya están en el CLAUDE.md.
argument-hint: "[qué cambiar]"
---

# Preferencias de trabajo

El usuario decide cómo se trabaja en cada proyecto. Lo que elige vive **solo** en la sección «Preferencias (ai-bank)» del `CLAUDE.md`, que leen la sesión principal y todos los agentes.

## Qué se pregunta

Fuente única de las preguntas y sus valores por defecto. El formato de la sección es el de `${CLAUDE_PLUGIN_ROOT}/templates/project/CLAUDE.md`: mismas líneas, con el valor elegido.

| Bloque | Línea de la sección | Por defecto | Otras opciones |
|---|---|---|---|
| Idiomas | **Código** | Inglés: identificadores, comentarios, archivos, carpetas, rutas, tablas y columnas | Español · términos del dominio en español y lo demás en inglés |
| | **Mensajes de commit** | Inglés | Español |
| | **Backlog y documentación** | Inglés: títulos y contenido | Español · solo los títulos en inglés |
| | **Interfaz** | Ninguno: pregúntalo. Propón el que ya use la interfaz. Sin interfaz, quita la línea | Español · inglés · varios idiomas |
| Commits y ramas | **Commits** | Sin preguntar, en la rama de la tarea y con la verificación en verde | Preguntar en cada commit · autorizar los del plan al aprobarlo |
| | **Fusión** | La aprueba el usuario. Commit de fusión (`--no-ff`), sin squash | Squash · rebase |
| | **Firma** | Se permite `Co-Authored-By` de Claude | Sin ninguna mención a herramientas de IA |
| Autonomía | **Ante una duda** | Preguntar en la tarea y seguir con otra aprobada e independiente | Parar y esperar · elegir la opción conservadora y anotarla |
| | **Encadenar tareas** | Sí, si están aprobadas | No: parar al acabar cada una |
| | **Piden permiso siempre** | Fusionar, push, reescribir el historial, borrar datos y desplegar | Añadir otras, como instalar dependencias |
| Revisión | **Rigor** | Proporcional al cambio | Ahorro · estricto (`core:orquestacion`, «Coste») |

El idioma de las respuestas no se pregunta: contestas en el que te escribe el usuario.

## Pasos

1. **Lee lo que hay**: `CLAUDE.md`, `git log --oneline -20` y, por encima, los nombres del código. Una regla escrita por el proyecto es su valor actual, aunque esté en otra sección («Git», «Idioma»). La sección recién copiada de la plantilla **no cuenta como elegida**: se nota porque **Interfaz** sigue `PENDIENTE`.
2. **Si `$ARGUMENTS` o el usuario piden un cambio concreto**, propón solo ese y ve al paso 5.
3. **Enseña la tabla** de valores: los actuales del proyecto y, en lo que no diga nada, los de por defecto. Pregunta con `AskUserQuestion` si los acepta o los personaliza. Si hay interfaz y no se sabe su idioma, pregúntalo en la misma llamada.
4. **Si personaliza**, pregunta por bloques con `AskUserQuestion`: como mucho cuatro preguntas por llamada, el valor propuesto primero y marcado «(Recomendado)», y cada opción con su consecuencia en una línea. No repitas lo ya contestado.
5. **Enseña el diff** del `CLAUDE.md` y escríbelo cuando lo apruebe. Si te ha llamado `core:init-context`, no escribas: pasa el resultado a su borrador.
6. **Cierra** en dos o tres líneas: qué queda elegido y que se cambia cuando quiera con `/core:preferencias`.

Sin usuario que conteste (sesión autónoma o sin `AskUserQuestion`): enseña la tabla y las preguntas en tu mensaje final. No des por elegido un valor por defecto ni escribas nada.

## En un proyecto que ya existe

- **Un dato, un sitio**: lo que pase a la sección se quita de «Git» o «Idioma» en el mismo diff. Las reglas que no son una de estas líneas (rama principal especial, política de versiones) se quedan donde están, tal cual.
- **Cambiar el idioma no traduce lo escrito.** Rige para lo nuevo. Si el código queda mezclado, dilo y propón una tarea aparte para migrarlo.
- Mientras no se migre, un módulo que ya existe conserva sus nombres: no metas dos idiomas en el mismo fichero.
- Si una skill del proyecto, un contexto de `.claude/context/` o un hook contradice lo elegido, señálalo y propón el cambio.

## Gotchas

- El título de la sección es literal: `## Preferencias (ai-bank)`. Lo busca el hook de inicio.
- El idioma de «Backlog y documentación» no cambia el título «Seguimiento (Backlog.md)» del `CLAUDE.md`, que activa el modo tablero, ni los nombres que pone el CLI (`tasks/`, `decisions/`, estados).
- `CLAUDE.md` y `.claude/context/` pueden seguir en español: son instrucciones para los agentes, no documentación del producto.
- «Sin preguntar» en **Commits** no autoriza fusionar ni hacer push.
