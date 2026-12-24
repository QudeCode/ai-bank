# Convenciones del banco

Cómo se escribe cada pieza de `ai-bank`. `meta:guardian` revisa contra este documento.

## Principio: común frente a específico

- **Común (el banco):** roles, métodos, principios, formatos de salida, workflows y conocimiento de stack que sirven en más de un proyecto.
- **Específico (cada proyecto):** nombres de módulos, rutas, decisiones, dominio de negocio, comandos. Vive en el `CLAUDE.md` del proyecto, en `.claude/context/<agente>.md` y en las skills del proyecto.
- Ningún fichero del banco contiene datos de un proyecto, clientes, URLs internas ni secretos. Los ejemplos son inventados y neutros.
- Los agentes del banco no se copian ni se editan en los proyectos: se afinan aquí, por el ciclo `retro` → issue → `promocionar`.

## Plugins por tipo

| Plugin | Tipo | Contiene |
|---|---|---|
| `core` | Base y gestión | Skills de orquestación y del ciclo de mejora. Plantilla de proyecto. Hook informativo de inicio |
| `dev` | Desarrollo | Agentes de plan, implementación, verificación y revisión; skills de diseño; workflows de revisión |
| `meta` | Meta | Agentes sobre el propio sistema de agentes |
| `stack-*` | Conocimiento de stack | Solo skills. Las cargan los agentes de `dev` según el contexto del proyecto |

Los agentes de dominio de un proyecto («utilidades») se quedan en ese proyecto. Un plugin `dominio-*` solo tiene sentido si el dominio se usa en ≥2 repos.

## Agentes (`plugins/<p>/agents/<nombre>.md`)

Frontmatter:
- `name`: igual al nombre del fichero, en kebab-case y en español.
- `description`: un disparador. Dice cuándo usarlo, cuándo **no** y en qué se diferencia de su vecino más parecido.
- `tools`: las mínimas. Los que solo revisan o proponen: `Read, Grep, Glob` (+ `Skill`, `WebSearch`, `WebFetch` si les hace falta). **Sin Bash ni escritura**: el solo lectura se impone con herramientas, porque los agentes de plugin ignoran `permissionMode` y `hooks`.
- `model`: siempre fijado, nunca `inherit`. `opus` para decidir, planificar y el juicio crítico (corrección, adversario); `sonnet` para la revisión secundaria (calidad, UX) y lo mecánico; `haiku` para recolectar datos simples.
- `skills`: solo las que necesita siempre, con prefijo (`dev:diseno-codigo`). Las condicionales se cargan con la herramienta Skill.

Cuerpo, en este orden:
1. **Rol** en 1-2 frases.
2. **Contexto del proyecto**: lee `.claude/context/<name>.md`; qué espera encontrar ahí; si no existe, sigue con los valores por defecto y lo dice en la entrega.
3. **Límites**: qué no hace nunca.
4. **Entrada** (si espera ficheros del encargo), y **Método** o **Modos/Roles**.
5. **Principios** (si aportan).
6. **Entrega**: formato fijo, corto, por gravedad (Bloquea / Conviene / Sugerencia) con `archivo:línea` y el arreglo concreto, y una línea final de veredicto. Si no hay nada significativo, lo dice.
7. **Aprendizaje**: propone «Propuestas para el contexto» con la sección y el texto exacto. Nunca escribe el contexto. Marca «(generalizable)» lo que valdría en otro proyecto.

El criterio vive en las skills: un agente carga la skill, no copia su método. Un agente nuevo solo si aporta ojos limpios, paralelismo, aislar un contexto caro o menos herramientas.

## Skills (`plugins/<p>/skills/<nombre>/SKILL.md`)

- `description`: un disparador. Qué hace, cuándo usarla y, si hay riesgo de confusión, cuándo no.
- Las que tienen efectos amplios o son flujos que lanza el usuario a propósito llevan `disable-model-invocation: true` (`init-context`, `retro`, `promocionar`). Las que el usuario pide con lenguaje normal («lo dejo aquí», «sigamos con…») no lo llevan (`traspaso`, `retomar`): si no, el coordinador no puede lanzarlas y acaba pidiendo al usuario que escriba el comando.
- No digas lo obvio: solo lo que saca a Claude de su comportamiento por defecto.
- Menos de 500 líneas. El detalle va en `references/` y se enlaza desde el SKILL.
- Termina con **Gotchas**: la sección de más valor, que crece con fallos reales.
- Para rutas dentro del plugin usa `${CLAUDE_PLUGIN_ROOT}`.

## Workflows (`plugins/<p>/workflows/<nombre>.js`)

- `meta` como literal puro (`name`, `description`, `whenToUse`, `phases`).
- Solo tramos automáticos: un workflow no puede preguntar a mitad. Las aprobaciones se quedan en la sesión.
- Usan los agentes del banco con `agentType: '<plugin>:<agente>'`. Así su método vive en un solo sitio.
- Entrada por `args`, con un preparador si falta. No callan lo que dejan fuera: lo dicen con `log()`.
- Cómo se lanzan: `core:orquestacion`, «Lanzar workflows». En el texto que lee el modelo (descripciones, skills, prompts) se nombran sin barra («el workflow `dev:revisar-cambios`»); la forma `/dev:revisar-cambios` queda para la documentación de usuario.
- Cumplen la sección **Coste proporcional**.

## Coste proporcional

El banco rinde por tarea, no a cualquier precio: el gasto sigue al tamaño y al riesgo del cambio.

- **Cada `agent()` de un workflow fija `model`**, salvo los que usan `agentType` y aceptan el modelo del frontmatter de ese agente. Sin `model` ni `agentType`, la llamada hereda el modelo de la sesión; `opts.model` manda sobre el del agente.

  | Tarea | `model` | `effort` |
  |---|---|---|
  | Preparar entradas, inventariar, recolectar (diff, zonas, rutas) | `haiku` | `low` |
  | Consolidar o redactar a partir de resultados ya hechos | `sonnet` | `low` |
  | Revisión secundaria (calidad, UX, reutilización, concreción, explicar) | `sonnet` | — |
  | Juicio crítico (corrección, adversario, plan, crítica de candidatos) | `opus` | — |

- **Niveles** `ligero | normal | completo` en los workflows de revisión. La definición vive en `core:orquestacion`, «Coste» (es lo que se instala con los plugins). Los workflows no pueden leer una skill: la copian literal con el comentario `// Niveles: copia literal de core:orquestacion «Coste»`, y la comprueban en código (lo de `completo` nunca se rebaja, aunque llegue `args.nivel`). El resto de piezas la enlazan.
- **Entradas preparadas**: los revisores parten del diff, del plan y de su «Mapa del código»; exploran solo para confirmar o refutar.
- **Lectura acotada**: cada turno reenvía todo lo leído, así que un fichero grande leído entero se paga en todos los turnos siguientes. Los agentes que exploran buscan con `Grep` (con contexto) y leen con `offset`/`limit` los ficheros largos (más de ~300 líneas); lo dice su método.
- **Roles excluyentes**: cada modo o rol dice qué no le toca, para no pagar dos veces el mismo hallazgo.
- **Agrupar** elementos pequeños (ficheros de contexto, memoria) en pocos agentes, no uno por elemento.
- Los agentes que exploran llevan `maxTurns` en el frontmatter como tope de seguridad.
- El workflow dice con `log()` el nivel usado y lo que dejó fuera.

## Evals (`plugins/<p>/evals/<caso>/`)

- Cada mejora promocionada deja un caso de regresión creado a partir del caso real anonimizado.
- `prompt.md` (frontmatter con `max_turns` y `allowed_tools`) y `graders/`, con al menos un grader barato (`regex`, `tool_used`, `file_exists`) más un `llm` con PASS y FAIL concretos si hace falta juicio.
- Los ficheros de partida, con `case.yaml` + `fixture.sh` (se ejecuta con `--scaffold`).
- `claude plugin eval plugins/<p> --runs 1 --scaffold --no-publish --allow-tools Write Edit` antes de subir la versión (las herramientas de escritura solo si algún caso las necesita).
- Los casos que usan Bash (los `tablero-*`, `commits-*` y `retomar-*` de `core`, que además necesitan `backlog` 2.x instalado) van aparte, con `--case` y `--allow-tools Write Edit Bash`. Exigen un sandbox que Windows no siempre tiene: si el evaluador se niega, ejecuta el `fixture.sh` en una carpeta desechable, lanza ahí el prompt con `claude -p --plugin-dir` y compara a mano con los graders.

## Plantillas (`plugins/core/templates/project/`)

- Es la fuente única de las plantillas y vive dentro de `core`, que es lo que se instala: `init-context` la lee en `${CLAUDE_PLUGIN_ROOT}/templates/project`. Sin enlaces simbólicos: git en Windows los guarda como ficheros de texto y la plantilla desaparece.
- Las secciones van vacías, con un comentario breve de qué poner, y terminan con **Gotchas**.
- `CLAUDE.md` del proyecto: corto (<200 líneas). Lleva los comandos, las reglas duras, las reglas sin excepción (candidatas a hook) y las preferencias de trabajo.

## Memoria del proyecto

Los agentes y skills del banco no inventan sitios para documentar: usan las capas de `core:memoria` (tarea, decisiones, hallazgos, glosario, documentos). Toda pieza que tome decisiones las contrasta con las vigentes, y toda pieza que descubra algo verificado lo propone como hallazgo.

Las reglas del proyecto mandan sobre el método de los agentes: cada agente lo dice en su sección de contexto.

## Preferencias del usuario

- **Lo que depende del gusto o del proyecto se pregunta, no se supone** (`decision-19`): idiomas, commits y ramas, autonomía y rigor. Si no están elegidas, se preguntan antes de empezar a trabajar, con una recomendación basada en el código. Las preguntas y los valores por defecto viven en `core:preferencias`; el formato, en la plantilla de `CLAUDE.md`; lo elegido, solo en el `CLAUDE.md` del proyecto.
- Las demás piezas **remiten** a la línea de «Preferencias (ai-bank)» y dicen qué hacer si falta. No repiten el valor por defecto.
- Los nombres de las líneas son los mismos en la skill y en la plantilla: lo comprueba `scripts/comprobar.mjs`.
- Una preferencia nueva solo si cambia lo que hacen los agentes y no tiene una respuesta válida para todos.

## Tablero (Backlog.md)

- **Los comandos de `backlog` viven solo en `core:backlog`** (y la puesta en marcha, en `core:init-context`). Las demás piezas dicen qué se registra y la enlazan: así, cambiar de versión o de herramienta toca un sitio.
- **Solo escribe el coordinador.** Un agente que produce algo para el tablero (criterios, evidencia, hallazgos, decisiones) lo devuelve en su entrega. Los workflows reciben la ruta de la tarea y la leen.
- **Un commit por paso y aprobación al fusionar** (`decision-20`): las reglas viven en `core:orquestacion` («Rama y commits») y las demás piezas la enlazan. Los agentes no hacen commits: devuelven la lista completa de ficheros para que los guarde el coordinador.
- **`Done` es del usuario**: ninguna pieza cierra una tarea por su cuenta. Lo sostienen las instrucciones, los evals y que el CLI rechaza `Done` con criterios abiertos; saltárselo con `--force` pide permiso. No se pide permiso en cada `Done` porque el usuario ya lo ha dado al aceptar.
- **Dos modos mientras dure la migración**: con la sección «Seguimiento (Backlog.md)» en `CLAUDE.md`, tablero; sin ella, `docs/`. Lo propio del modo `docs/` va en `core:memoria`, references/modo-docs.md, no repartido.
- Un proyecto migra solo si el usuario lo decide.
- Subir la versión probada de Backlog.md obliga a actualizar `core:backlog`, `core:init-context`, `plugins/core/scripts/backlog.mjs` y el README, y a pasar los evals `tablero-*` y `commits-*`.

## Imposición

Una instrucción es una orientación. Lo que no admite excepción va a:
- un hook;
- `permissions.deny`;
- un validador.

Los hooks que bloquean o modifican van en el `.claude/settings.json` de cada proyecto, vía `retro`: los de un plugin se ejecutarían en todos los proyectos que lo activan.

## Hooks del banco (`plugins/<p>/hooks/`)

Solo hooks **informativos** (`decision-10`, que sustituye en parte a `decision-3`):
- Solo `SessionStart`, y solo en `core`. Muestran el estado (`systemMessage`) e inyectan las reglas de guía (`additionalContext`).
- Nunca bloquean, piden permiso, escriben ficheros ni llaman a la red.
- Cualquier error → salida vacía y código 0. Rápidos (<200 ms): solo leen `.claude/settings*.json`, `CLAUDE.md`, `.claude/context/`, la carpeta de notas y los ficheros del tablero. No llaman al CLI de Backlog.md: la 2.x convierte los datos de la 1.x en su primer uso.
- Mensaje visible corto: completo al empezar, una línea al reanudar, nada tras compactar.
- Lo que el coordinador debe saber aunque el plugin no esté instalado va además en la plantilla de `CLAUDE.md`: un hook de un plugin ausente no se ejecuta.

## Versionado

- `version` solo en `plugins/<p>/.claude-plugin/plugin.json`, nunca en `marketplace.json`.
- **patch** para aclaraciones, **minor** para comportamiento o componentes nuevos, **major** para renombrar o quitar (con `renames` en `marketplace.json`).
- Sin subir la versión, los proyectos no reciben el cambio. `scripts/comprobar.mjs --base <rama>` (y la CI) lo comprueba.
- Cada versión, una entrada en `CHANGELOG.md`: qué recibe el proyecto y si tiene que hacer algo (p. ej. `/core:init-context`).

## Idioma

El del banco, no el de los proyectos. Instrucciones en español, concisas y directas. Nombres de componentes en español y kebab-case, sin tildes.
