---
name: init-context
description: Inicializa o actualiza el contexto específico de un proyecto para el banco ai-bank — CLAUDE.md, .claude/context/<agente>.md y el esqueleto de memoria del proyecto (decisiones, hallazgos, notas de trabajo) — analizando el código para rellenar las plantillas. Úsala al adoptar el banco en un proyecto existente o cuando un agente avise de que le falta su contexto.
disable-model-invocation: true
argument-hint: "[agente ...]"
---

# Inicializar el contexto del proyecto

Los agentes del banco son comunes y no se editan en el proyecto. Lo específico va en el proyecto, cada dato en un solo sitio (ver `core:memoria`):

| Qué | Dónde |
|---|---|
| Comandos, reglas duras, git y autoría, idioma, dónde está la documentación | `CLAUDE.md`, corto (<200 líneas) |
| Lo que solo necesita un rol | `.claude/context/<agente>.md` |
| Decisiones, hallazgos, notas de trabajo, glosario, planes | La carpeta de documentación (`<docs>`, por defecto `docs/`) |
| Conocimiento extenso que se consulta a veces | Skills del proyecto en `.claude/skills/` |

No escribas lo que Claude puede deducir leyendo el código (estructura de carpetas, stack evidente).

Plantillas (si no puedes leerlas, dilo en el borrador y usa los mínimos de abajo):
- `${CLAUDE_PLUGIN_ROOT}/templates/project/.claude/settings.json`
- `${CLAUDE_PLUGIN_ROOT}/templates/project/CLAUDE.md`
- `${CLAUDE_PLUGIN_ROOT}/templates/project/.claude/context/<agente>.md`
- `${CLAUDE_PLUGIN_ROOT}/templates/project/docs/`

## Pasos

1. **Alcance.** Si `$ARGUMENTS` nombra agentes, solo esos. Si no, los de los plugins activos en `.claude/settings.json` (`enabledPlugins`):
   - `dev@ai-bank` → arquitecto, revisor-plan, implementador, verificador, revisor-codigo, revisor-ux;
   - `meta@ai-bank` → arquitecto-agentes, guardian, investigador.

   Si no hay nada configurado, pregunta.
2. **Estado actual.** Lee `CLAUDE.md`, `.claude/` (context, skills, agents, settings) y la documentación existente. **Nunca sobrescribas**: lo que ya existe se actualiza con un diff propuesto.
3. **Documentación y memoria.**
   - Localiza la carpeta de documentación. Puede estar fuera del repo git a propósito; respétalo.
   - Mapea lo que ya existe a las capas de `core:memoria`:
     - ADR o decisiones → `decisiones/`;
     - hallazgos o *findings* → `hallazgos.md`;
     - glosario;
     - planes;
     - notas por ticket.
   - Para cada capa que falte, propone crear el esqueleto desde la plantilla `docs/`.
   - Para lo que ya existe con otro formato o nombre, propone conservarlo y declararlo en `CLAUDE.md`, o migrarlo. **Pregunta antes**: no renombres ni migres por tu cuenta.
4. **Analiza el repo**, leyendo solo lo necesario:
   - `README*`, manifiestos y scripts;
   - CI y config de lint, formato y tests;
   - `git log --oneline -40` y la rama principal;
   - las convenciones de commit (formato y política de autoría);
   - dónde están las piezas reutilizables.
5. **Reglas que mandan sobre el banco.** Busca en `CLAUDE.md` reglas que contradigan el método por defecto de los agentes (p. ej. «sin tests», «sin atribución de IA», un idioma, una plataforma fuera de alcance). Reflejalas en los contextos de los agentes afectados (implementador, revisor-codigo, revisor-plan, verificador) para que no las incumplan.
6. **Skills duplicadas.** Si `.claude/skills/` (o `.agents/skills/`) contiene skills que cubren lo mismo que el banco (diseño de código, refactor, clean code, glosario y ADR, mejora de arquitectura), propone quitarlas a favor de los equivalentes del banco:
   - diseño, refactor y clean code → `dev:diseno-codigo`;
   - glosario y ADR → `dev:modelo-dominio` + `core:memoria`;
   - mejora de arquitectura → el workflow `dev:mejorar-arquitectura`.

   Indica qué se perdería, si algo, y conserva lo propio del proyecto. Si `.claude/` está fuera de git, propón archivarlas (p. ej. `.claude/skills-archive/`) en lugar de borrarlas.
7. **Rellena cada plantilla** solo con lo que puedas comprobar, citando de dónde sale (`(de package.json)`). Lo que no sepas, déjalo como `<!-- PENDIENTE: … -->` y apúntalo como pregunta. Borra las secciones que no apliquen. Los comandos van al `CLAUDE.md`; los contextos los enlazan.
8. **Stack.** Si detectas NestJS, TypeORM, Prisma o React, propón activar `stack-nestjs@ai-bank` o `stack-react@ai-bank` y dilo en los contextos de `implementador` y `revisor-codigo`.
9. **`.claude/settings.json`**. Diff contra el existente partiendo de la plantilla. Si no puedes leerla, dilo y usa este mínimo (copia de la plantilla; si cambia allí, cambia aquí):
   - `"enableWorkflows": true` (sin él, los workflows del banco no existen en algunos planes);
   - `extraKnownMarketplaces.ai-bank`: `{ "source": { "source": "github", "repo": "QudeCode/ai-bank" }, "autoUpdate": true }`;
   - `enabledPlugins`: `core@ai-bank`, `dev@ai-bank` y `meta@ai-bank`, más los de stack que apliquen;
   - `permissions.deny`: `Read(./.env)` y `Read(./.env.*)`.

   Lo que la plantilla no sabe:
   - `permissions.allow` con los comandos de verificación del `CLAUDE.md` (tipos, lint, tests, build), uno por regla y escritos igual (`Bash(npm test:*)`, `Bash(npm run lint:*)`…). Los agentes que lanza un workflow **no pueden pedir permiso**: sin estas reglas, el verificador de `/dev:revisar-cambios` no ejecuta nada;
   - el `deny` de la plantilla solo cubre la raíz: busca con Glob `**/.env*` (fuera de `node_modules`) sin leerlos y añade `Read(./<carpeta>/.env)` y `Read(./<carpeta>/.env.*)` por cada carpeta que tenga uno;

   Si hay un `.claude/settings.local.json` que contradice las reglas duras del `CLAUDE.md`, señálalo.
10. **Enseña el borrador** antes de escribir:
   - una tabla por fichero, nuevo o diff;
   - las migraciones de documentación propuestas;
   - las skills que propones quitar;
   - las preguntas, numeradas;
   - un aviso de permisos: Claude Code trata `.claude/` como carpeta sensible y pide confirmación por **cada** fichero que se escribe ahí. Di cuántos avisos verá («vas a ver N avisos de permiso para `.claude/`: acéptalos»).

   Escribe solo lo aprobado: primero `CLAUDE.md` y la documentación, y todas las escrituras en `.claude/` juntas al final.
11. **Cierre.** Lista lo que queda `PENDIENTE` y termina con el **modo de trabajo**, que es lo que el usuario necesita para aprovechar el banco:
   - en 3-5 líneas, el flujo de `core:orquestacion` («Guiar al usuario»): plan con `dev:arquitecto` → revisión del plan → su aprobación → implementar → verificar y revisar → commit con su aprobación → `/core:traspaso` al pausar y `/core:retro` al cerrar;
   - que puede pedir las cosas en lenguaje normal: tú le dirás en qué paso estáis y qué necesitas;
   - si faltan plugins por instalar (agentes `dev:*` no disponibles), los comandos exactos.

## Gotchas

- Nunca copies valores de `.env`, credenciales, hosts internos ni datos de clientes a los contextos ni a la documentación.
- Si hay skills del proyecto con conocimiento de arquitectura, el contexto **enlaza** a ellas, no las resume.
- Un contexto largo se ignora. Cada `context/<agente>.md` debería caber en una pantalla o dos. Sigue las secciones de la plantilla del agente (las que no apliquen se borran) y termina siempre con **Gotchas**, aunque quede vacía.
- Los agentes propios que duplican a los del banco (revisor, verificador, planificador…) se tratan como las skills duplicadas: tabla de equivalencias, su contenido específico pasa a `.claude/context/` y se propone archivarlos (`.claude/agents-archive/`), no borrarlos.
- Si el repo git es una subcarpeta del workspace, declara su ruta en `CLAUDE.md` y en los contextos que usan git, y la carpeta de documentación junto al workspace si así lo quiere el proyecto.
- Si `CLAUDE.md` no tiene la sección «Modo de trabajo (ai-bank)» de la plantilla, propónla: es lo que hace que el coordinador use el banco aunque no cargue `core:orquestacion`.
- Un `CLAUDE.md` largo y valioso (Gotchas, flujos) no se recorta por norma: propón mover a una skill o a la documentación solo lo que no hace falta en cada sesión.
