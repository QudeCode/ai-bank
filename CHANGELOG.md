# Cambios

Qué recibe un proyecto cuando `autoUpdate` instala una versión nueva. Una entrada por versión de plugin,
la más reciente arriba.

## 2026-12-24 · Commits pequeños

### core 0.8.0
- **Un commit por paso**: cada tarea va en su rama y cada paso del plan se guarda al terminarlo, con sus comprobaciones
  en verde. Antes había un solo commit al final.
- El paso 6 pasa a ser «tu aceptación y la fusión»: tu «vale» cierra la tarea y autoriza fusionarla, si se te preguntó
  por las dos cosas. El push se pregunta aparte.
- Lo que hacen varios agentes en paralelo se guarda en commits separados. Lo generado y los cambios mecánicos, aparte.
- Por encima de unas 300 líneas o 15 archivos, el commit se divide o explica el motivo. No bloquea.
- Si el proyecto pide aprobar los commits, se pregunta en cada paso.
- `backlog`, `traspaso`, `retomar`, `init-context`, el modo `docs/`, la plantilla y el hook de inicio siguen este flujo.

### dev 0.10.0
- Plantilla de plan: «Tareas» pasa a «Pasos y commits», con el mensaje y la comprobación de cada paso. `arquitecto` los
  corta por intención y `revisor-plan` comprueba que cada uno se sostiene solo.
- `implementador` devuelve la lista completa de ficheros, agrupada por paso.
- El veredicto de `revisor-codigo` y `revisar-cambios` pasa de «Listo para commit» a «Sin bloqueos».

**Para los proyectos existentes:** si tu `CLAUDE.md` pide aprobar los commits, sigue mandando; ahora la pregunta llega en
cada paso, no una vez al final.

## 2026-12-23 · Preferencias por proyecto

### core 0.7.0
- **Skill nueva `core:preferencias`**: pregunta cómo quieres trabajar (idiomas, commits y ramas, autonomía y rigor de
  revisión) y lo guarda en la sección «Preferencias (ai-bank)» del `CLAUDE.md`. `init-context` la usa antes de crear
  el tablero.
- Valores por defecto: código, commits y `backlog/` en inglés; commits sin preguntar en la rama de la tarea; la fusión
  la apruebas tú.
- Plantilla: esa sección sustituye a «Git» e «Idioma».
- `orquestacion`: rigor proporcional, ahorro o estricto. Lo que exige `completo` no se rebaja nunca.
- `backlog`: títulos y contenido en el idioma elegido.
- **Con código ya escrito, recomienda según cómo está hecho**: idioma de nombres, tablas y commits, forma de fusionar y
  tamaño de los commits, con el motivo de cada recomendación.
- Hook de inicio: si faltan las preferencias, Claude las pregunta con tu primer mensaje, antes de atender la petición.
  Puedes dejarlo para otro momento. Las sesiones sin nadie que conteste no se paran.

### dev 0.9.0
- `arquitecto`, `implementador` y `revisor-codigo` aplican el idioma del código, aunque la petición esté en otro. Si el
  `CLAUDE.md` no fija ninguno, siguen el que ya use el código.
- `modelo-dominio`: el glosario recoge el nombre de cada concepto en el código.

**Para los proyectos existentes:** la primera sesión tras actualizar empieza con la encuesta. Hasta que contestes mandan
las reglas de su `CLAUDE.md`, nada se escribe sin tu aprobación y el código ya escrito no se traduce.

## 2026-12-23 · Ajustes tras la primera migración

### core 0.6.1
- Hook de inicio: la regla de commits remite a la sección Git del `CLAUDE.md`. Antes decía siempre «nunca sin
  aprobación» y contradecía a los proyectos que permiten hacerlos sin preguntar.
- `backlog`: avisa de que los listados en texto se cortan en 50 elementos.
- `init-context`: enlaza la guía para migrar un proyecto con `docs/`.

En el repositorio del banco, `scripts/migrar-a-backlog.mjs` hace la parte mecánica de esa migración (guía en el README).

## 2026-12-23 · Backlog.md por defecto

### core 0.6.0
- **Skill nueva `core:backlog`**: el trabajo se lleva en un tablero de Backlog.md. Una tarea por incremento, con su
  plan, criterios de aceptación, preguntas y evidencia. Estados `To Do → In Progress → Review → Done`; solo el
  usuario da una tarea por hecha.
- `orquestacion`, `memoria`, `traspaso`, `retomar`, `retro`, `promocionar` e `init-context` trabajan con el tablero.
  Decisiones, hallazgos, glosario y arquitectura viven en `backlog/`; `init-context` lo crea y propone un primer
  documento de arquitectura y las decisiones ya tomadas.
- Hook de inicio: muestra lo que espera tu revisión, las preguntas abiertas y lo que está en curso.
- `scripts/backlog.mjs`: pasa textos largos al CLI desde un fichero. En Windows, algunos lanzadores los rechazan.
- Plantilla: sección «Seguimiento (Backlog.md)», permisos del CLI, tareas y decisiones protegidas de la edición a
  mano. Ya no trae `docs/`.

### dev 0.8.0
- `arquitecto` propone los criterios de aceptación y divide lo que no cabe en una tarea; `verificador` da evidencia
  de cada criterio; `revisor-plan`, `revisor-codigo` e `implementador` leen la tarea.
- Workflows `revisar-plan` y `revisar-cambios`: aceptan `tarea`. `plan` sigue funcionando.

### meta 0.4.0
- `auditar-proyecto` contrasta el tablero con git; `guardian` comprueba que no se mezclen los dos modos.

**Para los proyectos existentes: nada cambia hasta que los migres.** Sin la sección «Seguimiento (Backlog.md)» en su
`CLAUDE.md` siguen usando `docs/`, aunque ya tengan una carpeta `backlog/`.

**Qué hacer:** instalar Backlog.md 2.x (`npm i -g backlog.md@2.0.5`). Convierte los datos de la 1.x la primera vez
que se usa en cada proyecto: haz commit antes.

## 2026-12-23

### core 0.5.1
- `init-context` propone `stack-nestjs` también al detectar Prisma. Las plantillas de contexto nombran `prisma-datos`.

### dev 0.7.0
- `implementador` carga `dev:diseno-codigo` y no escribe lo que el encargo no pide. `revisor-codigo` la carga en
  modo `calidad`.
- `diseno-codigo`: referencia de comprobaciones automáticas (complejidad, duplicados, código sin usar…).

### stack-nestjs 0.2.0
- Skill `prisma-datos`: modelo, migraciones, consultas, transacciones y semillas con Prisma 7 y PostgreSQL.

**Qué hacer:** en proyectos con Prisma, activar `stack-nestjs@ai-bank` y nombrar `stack-nestjs:prisma-datos` en los
contextos de `arquitecto`, `implementador` y `revisor-codigo`.

## 2026-12-22

### core 0.5.0
- Hook de inicio: antes de crear o modificar interfaz, el coordinador consulta la skill de Google
  `modern-web-guidance`. Mandan las reglas y los componentes del proyecto.

### dev 0.6.0
- `implementador`: la misma regla en su método.

**Qué hacer:** instalar el plugin de Google una vez por ordenador (README, «Frontend: Modern Web Guidance»).
Sin él, los agentes siguen trabajando y avisan.

## 2026-12-18

### core 0.4.0
- **Hook de inicio** (`SessionStart`, solo informa): al abrir Claude Code muestra que ai-bank está activo, el
  modo de trabajo en 7 pasos, el trabajo a medias en `docs/notas/` y avisos de configuración; inyecta al
  coordinador las reglas para guiar al usuario (decisión A10).
- `orquestacion`: sección «Guiar al usuario» («Paso N de 7», tabla de objeciones en el mensaje final, «sigue»
  solo autoriza el paso propuesto). Volver a pasar el revisor tras arreglos no triviales.
- `traspaso` y `retomar` se lanzan con lenguaje normal («lo dejo aquí», «sigamos con…»).
- `init-context`: rellena `permissions.allow` con los comandos de verificación, avisa de los permisos de
  `.claude/` y termina explicando el modo de trabajo.
- Plantillas dentro del plugin (antes, enlace simbólico que en Windows no funcionaba). La plantilla de
  `CLAUDE.md` trae «Modo de trabajo (ai-bank)» y el aviso si faltan los plugins.

### dev 0.5.1
- `revisar-cambios`: incluye los ficheros nuevos sin seguir en el diff; `args.solo` para pasar revisores
  sueltos con el diff preparado; menos agentes con pocos informes o nivel `completo` dado.
- `revisar-plan`: cuatro roles también en `normal`; tabla de objeciones para el usuario; informe en código con
  ≤5 hallazgos.
- `verificador`: ejecuta los comandos del `CLAUDE.md` tal cual y, si se deniegan, dice qué regla permitir.
- `arquitecto` y `revisor-codigo`: un duplicado en un fichero que el cambio ya toca se arregla en el mismo
  cambio. Los planes no escriben en `.claude/` como parte de «hecho».

**Para los proyectos existentes:** `autoUpdate` trae los plugins, pero no toca su `CLAUDE.md` ni su
`.claude/settings.json`. Ejecuta `/core:init-context` para añadir la sección «Modo de trabajo (ai-bank)» y
`permissions.allow`.

## 2026-11 · core, dev, meta 0.3.0

Coste proporcional (modelo fijado por agente, niveles de revisión), lanzar workflows, `auditar-proyecto`
agrupado. Historial completo: `git log`.
