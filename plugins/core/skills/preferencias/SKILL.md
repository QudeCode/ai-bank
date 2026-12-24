---
name: preferencias
description: Analiza el código y el historial de un proyecto, recomienda una configuración y pregunta al usuario cómo quiere trabajar — idiomas (código, commits, backlog, interfaz), commits y ramas, autonomía y rigor de revisión — y lo guarda en la sección «Preferencias (ai-bank)» de su CLAUDE.md. Úsala antes de cualquier otra cosa si el proyecto no tiene esa sección (lo avisa el hook de inicio), al adoptar el banco (la llama core:init-context) y cuando el usuario quiera ver o cambiar una de esas preferencias («los commits en español», «no me preguntes en cada commit», «gasta menos en revisiones»). No hace falta para aplicarlas en el trabajo diario: ya están en el CLAUDE.md.
argument-hint: "[qué cambiar]"
---

# Preferencias de trabajo

El usuario decide cómo se trabaja en cada proyecto. Lo que elige vive **solo** en la sección «Preferencias (ai-bank)» del `CLAUDE.md`, que leen la sesión principal y todos los agentes.

## Qué se pregunta

Fuente única de las preguntas y sus valores por defecto, que valen para un proyecto nuevo; con código escrito, manda la recomendación de abajo. El formato de la sección es el de `${CLAUDE_PLUGIN_ROOT}/templates/project/CLAUDE.md`: mismas líneas, con el valor elegido.

| Bloque | Línea de la sección | Por defecto | Otras opciones |
|---|---|---|---|
| Idiomas | **Código** | Inglés: identificadores, comentarios, archivos, carpetas, rutas, tablas y columnas | Español · términos del dominio en español y lo demás en inglés |
| | **Mensajes de commit** | Inglés | Español |
| | **Backlog y documentación** | Inglés: títulos y contenido | Español · solo los títulos en inglés |
| | **Interfaz** | Ninguno: pregúntalo. Propón el que ya use la interfaz. Sin interfaz, quita la línea | Español · inglés · varios idiomas |
| Commits y ramas | **Commits** | Sin preguntar, uno por paso del plan, en la rama de la tarea y con la verificación en verde | Preguntar en cada commit · autorizar los del plan al aprobarlo |
| | **Fusión** | A la rama principal real del repositorio. La aprueba el usuario. Commit de fusión (`--no-ff`), sin squash | Squash · rebase |
| | **Firma** | Se permite `Co-Authored-By` de Claude | Sin ninguna mención a herramientas de IA |
| Autonomía | **Ante una duda** | Preguntar en la tarea y seguir con otra aprobada e independiente | Parar y esperar · elegir la opción conservadora y anotarla |
| | **Encadenar tareas** | Sí, si están aprobadas | No: parar al acabar cada una |
| | **Piden permiso siempre** | Fusionar, push, reescribir el historial, borrar datos y desplegar | Añadir otras, como instalar dependencias |
| Revisión | **Rigor** | Proporcional al cambio | Ahorro · estricto (`core:orquestacion`, «Coste») |

El idioma de las respuestas no se pregunta: contestas en el que te escribe el usuario.

## Qué se recomienda si ya hay código

Mira cómo está hecho de verdad, no solo lo que dice el `CLAUDE.md`. Solo lectura, sin ficheros generados, dependencias ni `.env*`. En un repo grande, una muestra de cada módulo o un agente de exploración.

| Qué mirar | Qué recomendar |
|---|---|
| Nombres de carpetas y archivos (`git ls-files`), identificadores, rutas, tablas y columnas, comentarios | Un idioma claro: ese. Dominio en uno y lo técnico en otro, de forma constante: esa mezcla. Sin patrón o con muy poco código: inglés para lo nuevo |
| Mensajes de los últimos commits (`git log --oneline -40`) | El idioma que predomine |
| Títulos del tablero, `docs/` y textos de la interfaz | El idioma que predomine en cada uno. Sin tablero ni `docs/`, el del `README` o el `CLAUDE.md` |
| Fusiones y firmas (`git log --merges --oneline -10`, `git log -40 --format=%b`) | Lo que ya se haga, si es un patrón claro. Trabajar directamente en la rama principal no lo es: recomienda rama por tarea. Que falte la firma de Claude no significa que esté prohibida |
| Tamaño de los commits (`git log -20 --shortstat --format=%h`) | Si son enormes, dilo. Es un problema que corregir, no una costumbre que copiar |

- **Cada recomendación lleva su motivo**, con algo comprobable: «Código: español. Los 14 módulos y las 22 tablas están en español». Cuenta de verdad; si es una muestra, dilo.
- Si el código y el `CLAUDE.md` **no coinciden**, enseña los dos y pregunta cuál vale. No recomiendes llevar a otro idioma lo que su regla pide en inglés: que no se cumpla no es motivo para ampliar la excepción.
- Si recomiendas un idioma distinto del inglés para el código, ofrece siempre **pasar a inglés** en una pregunta propia (paso 3), nunca escondido en «personalizar», con su coste: lo nuevo en inglés, mezcla hasta migrar y una tarea aparte para la migración.
- Autonomía y rigor no se deducen del código: el valor actual del `CLAUDE.md` o, si no hay, el de por defecto.

## Pasos

1. **Lee lo que hay**: el `CLAUDE.md` y las señales de la sección anterior. Una regla escrita por el proyecto es su valor actual, aunque esté en otra sección («Git», «Idioma»). La sección recién copiada de la plantilla **no cuenta como elegida**: se nota porque conserva la marca `<!-- SIN ELEGIR … -->`. Mientras la tenga, sus líneas no autorizan nada: los commits, solo con aprobación.
2. **Si piden un cambio concreto** (`$ARGUMENTS` o el mensaje) y la sección **ya está elegida**, propón solo ese, enseña el diff y escríbelo cuando lo apruebe. Si no está elegida, ese cambio es una respuesta ya dada: haz la encuesta completa con ella puesta. Escribir solo una línea daría la sección por elegida.
3. **Enseña la tabla** (línea, valor actual, recomendado y motivo) solo con las líneas que cambian o se añaden, con motivos de una frase corta: se lee en un terminal. Las que siguen igual, juntas en una línea debajo. Después, el diff del `CLAUDE.md` que saldría de aceptarla. Pregunta con `AskUserQuestion` si acepta lo recomendado, conserva lo actual, personaliza o lo deja para otro momento. Si solo hay valores por defecto, bastan aceptar, personalizar y dejarlo. En la misma llamada, como preguntas aparte:
   - si el código no está en inglés: «¿En qué idioma escribo el código nuevo?», con el actual y el inglés como opciones, cada una con su consecuencia;
   - si hay interfaz y no se sabe su idioma: cuál es.
4. **Si personaliza**, pregunta por bloques con `AskUserQuestion`: como mucho cuatro preguntas por llamada, el valor recomendado primero y marcado «(Recomendado)», y cada opción con su consecuencia en una línea. No repitas lo ya contestado.
5. **Escribe la sección**, sin la marca `SIN ELEGIR`. Aceptar lo recomendado aprueba el diff que ya vio; si eligió otro idioma para el código, personalizó o conserva lo actual, enseña antes el diff nuevo y espera su aprobación. Si te ha llamado `core:init-context`, no escribas: pasa el resultado a su borrador.
6. **Cierra** en dos o tres líneas: qué queda elegido y que se cambia cuando quiera con `/core:preferencias`. Propón guardar el `CLAUDE.md` en un commit propio, según la política elegida: hasta que llegue a la rama principal, otras ramas y otras personas volverán a ver la encuesta. Si el usuario había pedido otra cosa, retómala ahora.

Conservar lo actual también se escribe en la sección: así no se vuelve a preguntar. Si lo deja para otro momento, no escribas nada; se le preguntará en la próxima sesión.

Sin `AskUserQuestion` pero con el usuario delante, haz las mismas preguntas en tu mensaje y espera.

En una sesión autónoma, donde nadie va a contestar: enseña la tabla y las preguntas en tu mensaje final. No des por elegido un valor por defecto ni escribas nada.

## En un proyecto que ya existe

- **Un dato, un sitio**: lo que pase a la sección se quita de «Git» o «Idioma» en el mismo diff. Las reglas que no son una de estas líneas (rama principal especial, política de versiones) se quedan donde están, tal cual.
- **Cambiar el idioma no traduce lo escrito.** Rige para lo nuevo. Si el código queda mezclado, dilo y propón una tarea aparte para migrarlo.
- Mientras no se migre, un módulo que ya existe conserva sus nombres: no metas dos idiomas en el mismo fichero.
- Si una skill del proyecto, un contexto de `.claude/context/` o un hook contradice lo elegido, señálalo y propón el cambio.

## Gotchas

- El título de la sección es literal: `## Preferencias (ai-bank)`. Lo busca el hook de inicio en `CLAUDE.md` y `.claude/CLAUDE.md`: escribe la sección en uno de los dos, no en un fichero importado con `@`.
- En modo `docs/` no hay tablero: donde una línea diga «tarea», escribe «ticket» o «plan», y las dudas van a su nota.
- El idioma de «Backlog y documentación» no cambia el título «Seguimiento (Backlog.md)» del `CLAUDE.md`, que activa el modo tablero, ni los nombres que pone el CLI (`tasks/`, `decisions/`, estados).
- `CLAUDE.md` y `.claude/context/` pueden seguir en español: son instrucciones para los agentes, no documentación del producto.
- «Sin preguntar» en **Commits** no autoriza fusionar ni hacer push.
