---
name: init-context
description: Inicializa o actualiza el contexto específico de un proyecto para el banco ai-bank — CLAUDE.md, .claude/context/<agente>.md y el tablero de Backlog.md (tareas, decisiones, hallazgos) — analizando el código para rellenar las plantillas. Úsala al adoptar el banco en un proyecto existente o cuando un agente avise de que le falta su contexto.
disable-model-invocation: true
argument-hint: "[agente ...]"
---

# Inicializar el contexto del proyecto

Los agentes del banco son comunes y no se editan en el proyecto. Lo específico va en el proyecto, cada dato en un solo sitio (ver `core:memoria`):

| Qué | Dónde |
|---|---|
| Comandos, reglas duras, preferencias de trabajo, seguimiento y documentación | `CLAUDE.md`, corto (<200 líneas) |
| Lo que solo necesita un rol | `.claude/context/<agente>.md` |
| Tareas con su plan, decisiones, hallazgos, glosario, documentos | El tablero (`backlog/`, skill `core:backlog`) |
| Conocimiento extenso que se consulta a veces | Skills del proyecto en `.claude/skills/` |

No escribas lo que Claude puede deducir leyendo el código (estructura de carpetas, stack evidente).

Plantillas (si no puedes leerlas, dilo en el borrador y usa los mínimos de abajo):
- `${CLAUDE_PLUGIN_ROOT}/templates/project/.claude/settings.json`
- `${CLAUDE_PLUGIN_ROOT}/templates/project/CLAUDE.md`
- `${CLAUDE_PLUGIN_ROOT}/templates/project/.claude/context/<agente>.md`

## Pasos

1. **Alcance.** Si `$ARGUMENTS` nombra agentes, solo esos. Si no, los de los plugins activos en `.claude/settings.json` (`enabledPlugins`):
   - `dev@ai-bank` → arquitecto, revisor-plan, implementador, verificador, revisor-codigo, revisor-ux;
   - `meta@ai-bank` → arquitecto-agentes, guardian, investigador.

   Si no hay nada configurado, pregunta.
2. **Estado actual.** Lee `CLAUDE.md`, `.claude/` (context, skills, agents, settings) y la documentación existente. **Nunca sobrescribas**: lo que ya existe se actualiza con un diff propuesto.

   **Preferencias.** Con ese estado leído y antes de seguir, carga la skill `core:preferencias` y pregunta al usuario cómo quiere trabajar (idiomas, commits y ramas, autonomía, rigor), con lo que ella recomiende según el código. Sáltatelo si la sección «Preferencias (ai-bank)» ya está elegida (existe y sin la marca `SIN ELEGIR`) o si el usuario lo ha aplazado en esta sesión. Va aquí porque el tablero y sus primeros documentos nacen en el idioma elegido. El resultado entra en el borrador del paso 10. Si no hay quien conteste, no te pares: sigue con el borrador, con la marca `SIN ELEGIR` en la sección, los valores como propuestos y sus preguntas.
3. **Documentación y memoria.**
   - **Proyecto sin documentación de trabajo previa**: tablero de Backlog.md, que es el modo por defecto.
     1. `backlog --version` debe ser 2.x. Si falta o es 1.x, dilo y propone `npm i -g backlog.md@2.0.5`: es global, y la 2.x convierte los datos de los demás proyectos con 1.x en su primer uso.
     2. Tras aprobarlo el usuario: `backlog init "<nombre>" --defaults --no-agent-instructions --task-prefix t --include-remote false`.
     3. En `backlog/config.yml`, `statuses: ["To Do", "In Progress", "Review", "Done"]` (el CLI no permite cambiarlo).
     4. La sección «Seguimiento (Backlog.md)» de la plantilla en `CLAUDE.md`, con ese título exacto: activa el modo.
     5. Que el tablero no nazca vacío. Propón un documento breve en `backlog/docs/arquitectura/` con lo que compruebes en el paso 4 (piezas, cómo se relacionan, con un diagrama Mermaid) y las decisiones ya tomadas que encuentres escritas o te confirme el usuario. Lo que deduzcas del código se queda `proposed`.
   - **Proyecto con `docs/`** (decisiones, hallazgos, notas, planes, glosario) **o con un `backlog/` propio sin esa sección**: sigue en modo `docs/` (`core:memoria`, references/modo-docs.md). Propone migrarlo (guía: «Migrar un proyecto con `docs/`» en https://github.com/QudeCode/ai-bank; el script no viene con el plugin, hay que clonar ese repositorio), di qué implica y **pregunta antes**: ni añadas la sección, ni renombres ni muevas nada por tu cuenta. Una migración a medias deja decisiones vigentes en dos sitios.
   - **Hay `docs/` con decisiones o planes y también la sección, pero no tablero**: es la plantilla recién copiada, no una migración. Pregunta si migrar o seguir con `docs/`; si sigue, propone quitar la sección.
   - **En modo `docs/`**, no lleves nada del tablero: quita del borrador los permisos de `backlog` (paso 9), declara en «Documentación» la carpeta `docs/` y sus rutas, y adapta «Modo de trabajo» (paso 1 sin tarea; sin `Review` ni `Done`; los commits por paso y la fusión, igual).
   - La carpeta de documentación puede estar fuera de git a propósito: respétalo.
4. **Analiza el repo**, leyendo solo lo necesario:
   - `README*`, manifiestos y scripts;
   - CI y config de lint, formato y tests;
   - `git log --oneline -40` y la rama principal;
   - las convenciones de commit que ya se siguen, para proponerlas en las preferencias;
   - dónde están las piezas reutilizables.
5. **Reglas que mandan sobre el banco.** Busca en `CLAUDE.md` reglas que contradigan el método por defecto de los agentes (p. ej. «sin tests», «sin atribución de IA», un idioma, una plataforma fuera de alcance). Reflejalas en los contextos de los agentes afectados (implementador, revisor-codigo, revisor-plan, verificador) para que no las incumplan.
6. **Skills duplicadas.** Si `.claude/skills/` (o `.agents/skills/`) contiene skills que cubren lo mismo que el banco (diseño de código, refactor, clean code, glosario y ADR, mejora de arquitectura), propone quitarlas a favor de los equivalentes del banco:
   - diseño, refactor y clean code → `dev:diseno-codigo`;
   - glosario y ADR → `dev:modelo-dominio` + `core:memoria`;
   - mejora de arquitectura → el workflow `dev:mejorar-arquitectura`.

   Indica qué se perdería, si algo, y conserva lo propio del proyecto. Si `.claude/` está fuera de git, propón archivarlas (p. ej. `.claude/skills-archive/`) en lugar de borrarlas.
7. **Rellena cada plantilla** solo con lo que puedas comprobar, citando de dónde sale (`(de package.json)`). Lo que no sepas, déjalo como `<!-- PENDIENTE: … -->` y apúntalo como pregunta. Borra las secciones que no apliquen. Los comandos van al `CLAUDE.md`; los contextos los enlazan.
8. **Stack.** Si detectas NestJS, TypeORM, Prisma o React, propón activar `stack-nestjs@ai-bank` o `stack-react@ai-bank` y dilo en los contextos de `implementador` y `revisor-codigo`.
9. **`.claude/settings.json`**. Diff contra el existente partiendo de la plantilla; en modo `docs/`, sin sus reglas de `backlog`. Si no puedes leerla, dilo y usa este mínimo (copia de la plantilla; si cambia allí, cambia aquí):
   - `"enableWorkflows": true` (sin él, los workflows del banco no existen en algunos planes);
   - `extraKnownMarketplaces.ai-bank`: `{ "source": { "source": "github", "repo": "QudeCode/ai-bank" }, "autoUpdate": true }`;
   - `enabledPlugins`: `core@ai-bank`, `dev@ai-bank` y `meta@ai-bank`, más los de stack que apliquen;
   - `permissions.deny`: `Read(./.env)` y `Read(./.env.*)`;
   - con tablero, además: `allow` de `Bash(backlog:*)` y `Bash(node "*/scripts/backlog.mjs" *)` (con las comillas escapadas en el JSON); `ask` de `Bash(backlog cleanup:*)`, `Bash(backlog * delete *)`, `Bash(backlog * --force*)` y las dos últimas también para `node "*/scripts/backlog.mjs"`; `deny` de `Edit(./backlog/tasks/**)`, `Edit(./backlog/decisions/**)` y `Edit(./backlog/milestones/**)`.

   Lo que la plantilla no sabe:
   - `permissions.allow` con los comandos de verificación del `CLAUDE.md` (tipos, lint, tests, build), uno por regla y escritos igual (`Bash(npm test:*)`, `Bash(npm run lint:*)`…). Los agentes que lanza un workflow **no pueden pedir permiso**: sin estas reglas, el verificador de `/dev:revisar-cambios` no ejecuta nada;
   - el `deny` de la plantilla solo cubre la raíz: busca con Glob `**/.env*` (fuera de `node_modules`) sin leerlos y añade `Read(./<carpeta>/.env)` y `Read(./<carpeta>/.env.*)` por cada carpeta que tenga uno;

   Si hay un `.claude/settings.local.json` que contradice las reglas duras del `CLAUDE.md`, señálalo.
10. **Enseña el borrador** antes de escribir:
   - una tabla por fichero, nuevo o diff;
   - la sección «Preferencias (ai-bank)» con lo elegido;
   - las migraciones de documentación propuestas;
   - las skills que propones quitar;
   - las preguntas, numeradas;
   - un aviso de permisos: Claude Code trata `.claude/` como carpeta sensible y pide confirmación por **cada** fichero que se escribe ahí. Di cuántos avisos verá («vas a ver N avisos de permiso para `.claude/`: acéptalos»).

   Escribe solo lo aprobado: primero `CLAUDE.md` y la documentación, y todas las escrituras en `.claude/` juntas al final.
11. **Cierre.** Lista lo que queda `PENDIENTE` y termina con el **modo de trabajo**, que es lo que el usuario necesita para aprovechar el banco:
   - en 3-5 líneas, el flujo de `core:orquestacion` («Guiar al usuario»): tarea y plan con `dev:arquitecto` → revisión del plan → su aprobación → implementar en una rama, con un commit por paso → verificar y revisar → la prueba en `Review` y la acepta, con la fusión (en modo `docs/`, aprueba la fusión) → `/core:traspaso` al pausar y `/core:retro` al cerrar;
   - con tablero: que lo abre con `backlog browser`, que lo que espera su decisión sale en «Waiting for you» y lo terminado en `Review`;
   - que puede pedir las cosas en lenguaje normal: tú le dirás en qué paso estáis y qué necesitas;
   - si faltan plugins por instalar (agentes `dev:*` no disponibles), los comandos exactos.

## Gotchas

- Nunca copies valores de `.env`, credenciales, hosts internos ni datos de clientes a los contextos ni a la documentación.
- Si hay skills del proyecto con conocimiento de arquitectura, el contexto **enlaza** a ellas, no las resume.
- Un contexto largo se ignora. Cada `context/<agente>.md` debería caber en una pantalla o dos. Sigue las secciones de la plantilla del agente (las que no apliquen se borran) y termina siempre con **Gotchas**, aunque quede vacía.
- Los agentes propios que duplican a los del banco (revisor, verificador, planificador…) se tratan como las skills duplicadas: tabla de equivalencias, su contenido específico pasa a `.claude/context/` y se propone archivarlos (`.claude/agents-archive/`), no borrarlos.
- Si el repo git es una subcarpeta del workspace, declara su ruta en `CLAUDE.md` y en los contextos que usan git, y la carpeta de documentación junto al workspace si así lo quiere el proyecto.
- Si `CLAUDE.md` no tiene la sección «Modo de trabajo (ai-bank)» de la plantilla, propónla (adaptada si está en modo `docs/`): es lo que hace que el coordinador use el banco aunque no cargue `core:orquestacion`.
- Un `CLAUDE.md` largo y valioso (Gotchas, flujos) no se recorta por norma: propón mover a una skill o a la documentación solo lo que no hace falta en cada sesión.
