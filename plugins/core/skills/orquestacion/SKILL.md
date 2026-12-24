---
name: orquestacion
description: Cómo repartir el trabajo entre la sesión principal, los subagentes y los workflows del banco (dev, meta), y cómo se guarda en git (rama por tarea, un commit por paso, fusión). Úsala al planificar o ejecutar una feature con varios pasos, antes de lanzar un subagente o un workflow, al escribir un encargo para un agente, al recibir sus resultados o antes de hacer commits o fusionar una tarea. No hace falta para preguntas sueltas ni cambios triviales.
---

# Orquestación

La sesión principal coordina: habla con el usuario, decide qué se delega, escribe los encargos, junta los resultados y se ocupa de git y del tablero. Los subagentes no ven la conversación ni pueden lanzar otros subagentes.

## Cuándo delegar

Delega solo si se cumple una de estas condiciones:

- **Revisión con ojos limpios**: un plan o un diff revisado por quien no lo escribió (`dev:revisor-plan`, `dev:revisor-codigo`, `dev:revisor-ux`).
- **Leer mucho y devolver poco**: explorar un área grande, auditar o investigar (`dev:arquitecto`, `meta:*`).
- **Trabajo independiente en paralelo**: unidades sin dependencias entre sí y con un plan cerrado (`dev:implementador`, uno por unidad).
- **Menos herramientas**: una tarea que debe ser de solo lectura.

No delegues:

- Trabajo secuencial en el que cada paso depende del anterior.
- Dos agentes que editan los mismos ficheros.
- Tareas pequeñas.
- Delegar para «obtener mejor respuesta»: no mejora nada; un revisor nuevo sí.

**Un solo escritor.** Por defecto implementa la sesión principal. Si hay varios implementadores en paralelo, cada uno tiene ficheros disjuntos.

## El tablero

Si el `CLAUDE.md` del proyecto tiene la sección «Seguimiento (Backlog.md)», cada feature es una tarea y todo su recorrido queda en ella: plan, criterios, preguntas, evidencia y resultado. Es lo que el usuario revisa. Carga la skill `core:backlog` antes del paso 1: ahí están los estados y los comandos. Solo tú escribes en el tablero.

Si no la tiene, trabaja en modo `docs/`: antes del paso 1, lee «Pasos · Flujo de una feature» de [modo-docs](../memoria/references/modo-docs.md), que dice qué cambia en los pasos 0 y 2-8, y no ejecutes `backlog`. Propón migrar una vez, sin insistir.

## Guiar al usuario

El usuario habla solo contigo y no tiene por qué conocer el banco. Que lo aproveche depende de que tú lo hagas visible:

- **Primer contacto o «¿cómo trabajamos?»**: el flujo en 3-5 líneas y una tabla corta de quién hace qué:

  | Paso | Quién |
  |---|---|
  | Plan como contrato | `dev:arquitecto` (te hará las preguntas que solo tú puedes decidir) |
  | Revisión del plan | `/dev:revisar-plan`: 4 revisores con ojos limpios (explicar, adversario, reutilización, concreción) |
  | Implementar | la sesión principal, con un commit por paso en la rama de la tarea; `dev:implementador` para trabajo paralelo |
  | Verificar y revisar | `/dev:revisar-cambios`: verificador + revisor de corrección + revisor de calidad (+ UX si hay interfaz) |
  | Aceptar y fusionar | tú: pruebas lo que está en `Review` y dices «vale» o qué cambiar |
  | Pausar / retomar | `/core:traspaso` / `/core:retomar` (o «lo dejo aquí» / «sigamos con …») |

- **En cada respuesta de una feature**: empieza con la tarea y el paso del flujo en el que estás («T-12 · Paso 2 de 7 · revisión del plan»), di qué agentes o workflows corrieron y qué encontraron, y termina con el siguiente paso y **una** pregunta con lo que necesitas.
- **Tras revisar el plan**: tabla «objeción → quién la vio → cómo se resolvió (o por qué se rechazó)» **en tu mensaje final al usuario** (no basta con dejarla en el plan ni en un mensaje intermedio). Es lo que permite al usuario confiar en el plan sin leerlo entero.
- **Numeración para el usuario**: «Paso N de 7», siempre la misma: 1 plan (pasos 0-2 de «Flujo de una feature») · 2 revisión del plan (3) · 3 aprobación (4) · 4 implementar (5) · 5 verificar y revisar (6-7) · 6 tu aceptación y la fusión (8) · 7 cierre (9).
- **«Sigue», «vale», «adelante»** autorizan solo el siguiente paso que propusiste. No abras trabajo nuevo (otro arreglo, otra feature) sin preguntar, aunque lo hayas mencionado como pendiente. Excepción: una tarea ya aprobada, si la línea «Encadenar tareas» de las preferencias lo permite.
- **Tras implementar**: los commits de la rama (`git log --oneline <base>..HEAD`) con qué aporta cada uno, cómo se verificó (comandos y resultado), qué dijeron los revisores y **cómo puede probarlo él**, antes de pedir la aceptación y la fusión.
- **Cambio pequeño**: dilo («cambio pequeño: sin plan; lo reviso con un revisor directo») para que el usuario sepa por qué se salta pasos.
- **Si falta algo del banco** (agentes `dev:*` que no aparecen, `Workflow` no disponible, contexto vacío): díselo al usuario en la primera respuesta con el comando exacto para arreglarlo, antes de seguir a mano.
- **Propuestas para el contexto**: no interrumpas el flujo con ellas; júntalas y ofrécelas al cerrar (`/core:retro`), salvo que bloqueen.

## Flujo de una feature

0. **Retomar o empezar.** Si el trabajo viene de otra sesión: `/core:retomar <ticket>`. Las decisiones vigentes y los hallazgos (`core:memoria`) son parte del contexto de cualquier plan. Si es nuevo, crea la tarea; si son varios incrementos, propón la división antes de planificar.
1. **Entender.** Si hay que leer mucho código, delega la exploración.
2. **Plan.** `dev:arquitecto` redacta el plan como contrato. Con tablero: pasa la tarea a `In Progress`, indícale un borrador en el scratchpad y carga en la tarea el plan y los criterios que proponga. Si devuelve «Preguntas», házselas al usuario todas juntas y **continúa el mismo agente** con las respuestas, sin lanzar uno nuevo.
3. **Revisar el plan.** El workflow `dev:revisar-plan` con `{ tarea: "<ruta del fichero de la tarea>", nivel }` (en modo `docs/`, `{ plan, nivel }`) o, si el plan es `ligero`, un revisor directo (ver Coste). Corrige el plan y los criterios de la tarea con los hallazgos.
4. **Aprobación del usuario** del plan, de sus pasos y de los criterios. Anótala en la tarea.
5. **Implementar.** Crea antes la rama de la tarea y haz **un commit al terminar cada paso** (ver «Rama y commits»). Por defecto, en la sesión principal. Usa `dev:implementador` solo para pasos del plan marcados como paralelizables.
6. **Verificar y revisar.** El workflow `dev:revisar-cambios` con `{ base, tarea, nivel }` (en modo `docs/`, `plan` en vez de `tarea`) o, si no hay workflows, a mano en paralelo: `dev:verificador` + `dev:revisor-codigo` en `correccion` (+ `calidad` si no es `ligero`) + `dev:revisor-ux` si toca UI.
7. **Corregir** lo que bloquea y lo marcado *ahora* (incluidos los duplicados en ficheros tocados), en commits propios, y volver a verificar. Si la corrección cambia código más allá de una línea, vuelve a pasar el revisor que lo encontró (y `calidad` si tocaste UI o añadiste piezas nuevas): un arreglo sin revisar es código sin revisar.
   Con tablero y todo resuelto, marca los criterios demostrados con su evidencia, escribe el resumen final y pasa la tarea a `Review`. Un criterio sin evidencia no se marca: dilo.
8. **Aceptación y fusión.** Una sola pregunta que nombre las dos cosas: «¿Aceptas T-12 y la fusiono en `main`?». El «vale» cierra la tarea (`Done`) y autoriza esa fusión, nada más. **Nunca pases a `Done` ni fusiones sin él.** Si pide cambios, la tarea vuelve a `In Progress` y se corrige en commits nuevos. Si acepta sin que le hayas nombrado la fusión, o solo mueve la tarjeta, pregúntala. Cómo fusionar, en «Rama y commits».
9. **Pausa:** `/core:traspaso` deja nota, hallazgos y decisiones listos para otro chat. **Cierre de la feature:** `/core:retro`, que incluye el traspaso.

## Rama y commits

El usuario sigue el desarrollo en el historial: cada commit debe poder leerse y entenderse solo. Mandan las líneas «Commits», «Fusión», «Firma» y «Mensajes de commit» de «Preferencias (ai-bank)» o la política de git del `CLAUDE.md`. **Si no autorizan los commits sin preguntar, o la sección sigue `SIN ELEGIR`, pide permiso para cada uno.** Los subagentes nunca hacen commit.

- **Rama**: no se implementa en la principal, tampoco un cambio pequeño, salvo que el `CLAUDE.md` lo diga. Tras aprobar el plan, créala desde la principal al día, con el nombre del plan o `<tipo>/<tarea>-<slug>`. Un cambio pequeño sin plan ni tarea: `<tipo>/<slug>`, normalmente un solo commit, y al final solo se pregunta la fusión. Si el árbol tenía cambios que no son tuyos, no los incluyas ni los descartes: dilo.
- **Un commit por paso**, al terminarlo y no al final de la tarea: con sus tests y con las comprobaciones de lo tocado en verde. No empieces un paso con el anterior sin guardar. Si algo no pasa y no puedes arreglarlo, no lo guardes como terminado ni acumules más encima: anótalo en la tarea y para o pregunta.
- **Rutas concretas** en `git add`, nunca `-A` ni `.`, y repasa `git diff --cached --stat` antes de guardar. Si el índice tiene algo que no es del paso, o un fichero del paso ya traía cambios ajenos, no hagas el commit: di cuáles y pregunta. Sin `--no-verify`.
- **Aparte**: lo generado (lockfiles, migraciones automáticas) y los cambios mecánicos amplios (renombrar, mover, formatear) van en su propio commit.
- **Tamaño**: por encima de unas 300 líneas o 15 archivos, sin contar lo generado, divide el commit o explica el motivo en su mensaje. Es un aviso, no un bloqueo.
- **El tablero**: los cambios de la tarea van con el paso que describen. La aprobación del plan, el paso a `Review` y el cierre, en un commit pequeño propio. **Cada tarea se escribe desde su rama**: antes de anotarla, aceptarla o devolverla, comprueba `git branch --show-current` y cámbiate a la suya con el árbol limpio. Desde otra, el CLI cambia una copia vieja sin avisar o la rechaza. Si la siguiente tarea solo existe en la rama de otra sin fusionar, su rama parte de esa.
- **En paralelo**: al recibir la entrega de cada `dev:implementador`, comprueba sus ficheros y guárdala en sus propios commits, uno por paso, antes de mezclarla con otra. Si una comprobación falla por lo que otro aún está escribiendo, espera a que acabe; los commits siguen siendo uno por entrega.
- **Correcciones**, de la revisión o del usuario: commits nuevos, sin reescribir los anteriores (`--amend`, `rebase`, `squash`).
- **Si el proyecto pide aprobar cada commit**: al acabar cada paso, enseña los ficheros, la comprobación y el mensaje, pregunta y no sigas con el siguiente hasta tener respuesta. Si autoriza los del plan al aprobarlo, pregunta solo por los que no estaban en él. Los cambios del tablero no se preguntan aparte: la aprobación del plan va en el commit del primer paso; el paso a `Review`, en el del cierre, que el «vale» final ya incluye.
- **Tarea que depende de otra sin aceptar**: su rama parte de la rama de esa otra, que también es su `base` al revisar. Si la primera cambia, tráela con una fusión. Se aceptan y fusionan en orden: el «vale» de una no vale para la otra. Con squash o rebase, fusionar la primera puede dar conflictos en la segunda con cambios ya aceptados: avisa antes de resolverlos.
- **Fusionar**, con el «vale» y en este orden:
  1. `git fetch` si hay remoto. Si la principal avanzó, tráela a la rama y vuelve a verificar. Si algo falla o resolver un conflicto cambia el código, no fusiones: enséñalo y vuelve a preguntar.
  2. Pon `Done` y guárdalo en la rama de la tarea.
  3. Cámbiate a la principal y fusiona como diga «Fusión»: por defecto `git merge --no-ff <rama>`, sin squash, para que se vean los pasos. Si dice squash o rebase, el «vale» lo autoriza solo para esa fusión.

  El push se pregunta aparte. Si el proyecto fusiona con pull request, la pregunta nombra las tres cosas: push, pull request y fusión.
- **Autoría**: si el proyecto prohíbe mencionar herramientas de IA, nada de atribuciones en commits, código ni ramas.

En una sesión autónoma rige lo mismo, y nunca se fusiona. Con los commits autorizados, llega hasta `Review`. Si hay que pedir permiso para ellos, para al acabar el primer paso, sin commit, y deja la pregunta en la tarea y en tu mensaje final.

## Lanzar workflows

Un workflow no puede pararse a preguntar: úsalo para tramos automáticos (revisar, auditar), no para lo que necesita aprobación.

- Con la herramienta `Workflow` y el nombre del plugin: `{ name: "dev:revisar-plan", args: { tarea: "<ruta>" } }`.
- Aparecen en la lista de `Skill`, pero `Skill` no los ejecuta: solo devuelve la instrucción («Invoke: Workflow(…)»). Si llamaste a `Skill`, sigue con `Workflow`; no repitas `Skill`.
- No con `scriptPath` a la carpeta del plugin: la ruta cambia según la instalación.
- Si `Workflow` no existe en la sesión, faltan los workflows en los ajustes (`"enableWorkflows": true`): díselo al usuario y, mientras, usa la vía a mano de los pasos 3 y 6.

## Coste

Cada agente paga su propia lectura del código. Antes de delegar:
- **Niveles** de los workflows de revisión (fuente única; los workflows la copian). En `revisar-plan`, `normal` y `completo` usan los cuatro roles; `ligero`, uno:
  - `completo`: toca autenticación, permisos, seguridad, migraciones o esquema de datos, el contrato entre capas, o crea un módulo;
  - `ligero`: hasta ~150 líneas en una sola capa y nada de lo anterior;
  - `normal`: el resto.
- **Rigor elegido por el usuario** (línea «Rigor» de «Preferencias (ai-bank)» en el `CLAUDE.md`; sin ella, proporcional). Con ahorro o estricto, clasifica tú el cambio con la definición de arriba y pasa siempre `nivel`:
  - *proporcional*: el nivel que salga;
  - *ahorro*: lo `normal` se trata como `ligero`;
  - *estricto*: lo `ligero` se trata como `normal`, también en los cambios pequeños.
- Pasa `nivel` si ya conoces el cambio; si no, lo decide el workflow. Lo de `completo` nunca se rebaja, tampoco con ahorro. Si el plan ya dice `Nivel: completo`, pásalo: el workflow se ahorra el agente que clasifica.
- **Cambio `ligero`** (salvo con rigor estricto): basta un revisor directo (`dev:revisor-codigo` en `correccion`; para un plan, `dev:revisor-plan` en rol «adversario, incluyendo concrecion»), o el workflow con `nivel: "ligero"`.
- **Un solo revisor sobre el código** (cambio pequeño, comprobar un arreglo): el workflow `dev:revisar-cambios` con `solo: ["correccion"]` (o `calidad`, `ux`, `verificador`). Prepara él el diff, ficheros nuevos incluidos, y no consolida con otro agente.
- **Encargos con entradas**: pasa rutas, la tarea (o el plan) y su «Mapa del código» para que el agente no reexplore.
- No relances un workflow entero para comprobar un arreglo puntual: un revisor directo en el modo que lo detectó.

## Escribir un encargo

El encargo es todo el contexto del agente. Incluye:

- **Objetivo** en una frase y, si aplica, el **modo o rol** del agente.
- **Artefactos**: ID y ruta de la tarea (o ruta del plan), ruta del fichero con el diff, ficheros o directorios en juego.
- **Límites**: qué puede tocar y qué no.
- **Lo que ya se sabe** y que el agente no puede deducir (decisiones de la conversación, respuestas del usuario).
- **Condición de parada** y **qué debe devolver**, si difiere de su formato de entrega.

No copies el `CLAUDE.md` ni el contexto del proyecto: el agente ya los lee.

### Diff para revisores (no tienen Bash)

Mejor el workflow `dev:revisar-cambios` con `solo` (arriba). A mano:

```bash
git diff <base>...HEAD > "$D/diff.patch"; git diff >> "$D/diff.patch"; git diff --cached >> "$D/diff.patch"
git ls-files --others --exclude-standard   # ficheros nuevos: por cada uno, git diff --no-index /dev/null <fichero> >> "$D/diff.patch"
git diff --stat <base>...HEAD > "$D/diff.stat"
```

Con tablero, añade `-- . ":(exclude,glob)**/backlog/tasks/**"` a esas órdenes, menos a `git diff --no-index`, que no lo admite: los apuntes de la tarea no son código que revisar.

`git diff` no ve los ficheros nuevos sin seguir, que suelen ser el núcleo del cambio: no te los saltes.

`$D`, por orden: el scratchpad de la sesión; un directorio de `mktemp -d`; o, si no se puede escribir fuera, `.revisar-cambios/` en el directorio de trabajo (bórralo después y no lo incluyas en el commit). Nunca dentro de `.git/` ni de `.claude/`: son rutas protegidas. La rama base está en el contexto del proyecto; si no, pregúntala. Pasa las rutas en el encargo. Para revisar la salida de validadores o tests, guárdala igual en un fichero.

## Al recibir resultados

- Pasa a otros agentes lo que devolvió uno **íntegro**, sin parafrasear.
- Lo que devuelvan para el tablero (criterios, evidencia, hallazgos, decisiones, preguntas) lo registras tú: ellos no lo escriben.
- Junta las preguntas de todos los agentes en **un solo mensaje** al usuario.
- Tras cualquier escritura de un agente, comprueba con `git status --short` que solo cambió lo esperado y guarda su entrega («Rama y commits», En paralelo).
- Las «Propuestas para el contexto» de los agentes se enseñan al usuario. Solo se escriben en `.claude/context/` si las aprueba. Las marcadas «(generalizable)» se guardan para `/core:retro`.

## Contexto del proyecto

Cada agente del banco lee `.claude/context/<agente>.md`. Si un agente informa de que falta, propón `/core:init-context`. Las reglas del proyecto (`CLAUDE.md`, contexto) mandan sobre el método por defecto de los agentes y skills del banco. Por ejemplo, si el proyecto excluye los tests, nadie propone tests. Recuérdalo en el encargo cuando la regla sea poco habitual.

## Gotchas

- Los agentes de plugin ignoran `permissionMode` y `hooks`. El «solo lectura» lo imponen sus `tools`. Por eso los revisores necesitan el diff en un fichero.
- Un subagente no hereda lo hablado en la conversación: lo que no esté en el encargo no existe para él.
- Si el repo git es una subcarpeta del workspace, cada encargo que use git lleva la ruta del repo (`Repo: <ruta>`): el agente arranca en la raíz del workspace, que no es un repo.
