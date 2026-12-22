# ai-bank

Banco personal de agentes, skills y workflows para Claude Code, distribuido como **marketplace de plugins**.

- **Lo común vive aquí**: roles, métodos, formatos de salida, workflows y conocimiento de stack.
- **Lo específico vive en cada proyecto**: `CLAUDE.md` y `.claude/context/<agente>.md`, que los agentes leen antes de actuar.
- Los dos se mejoran con el uso: el proyecto ajusta su contexto y lo generalizable vuelve al banco.

## Plugins

| Plugin | Tipo | Componentes |
|---|---|---|
| `core` | Base y gestión | Skills: `orquestacion`, `memoria`, `/core:init-context`, `/core:retomar`, `/core:traspaso`, `/core:retro`, `/core:promocionar`. Hook de inicio (modo de trabajo). Plantilla de proyecto |
| `dev` | Desarrollo | Agentes: `arquitecto`, `revisor-plan`, `implementador`, `verificador`, `revisor-codigo` (modos `correccion` y `calidad`), `revisor-ux`. Skills: `diseno-codigo`, `modelo-dominio`. Workflows: `/dev:revisar-plan`, `/dev:revisar-cambios`, `/dev:mejorar-arquitectura` |
| `meta` | Meta | Agentes: `guardian`, `arquitecto-agentes`, `investigador`. Workflow: `/meta:auditar-proyecto` |
| `stack-nestjs` | Stack | Skills: `nestjs-backend`, `typeorm-datos`, `prisma-datos` |
| `stack-react` | Stack | Skill: `react-frontend` |

`dev` y `meta` no declaran dependencia de `core` (rompería los evals aislados), pero lo usan: actívalos juntos, como hace la plantilla. Los agentes se invocan con prefijo (`dev:revisor-codigo`, o `@agent-dev:revisor-codigo`).

Flujo de una feature (detalle en la skill `core:orquestacion`):

```
/core:retomar → dev:arquitecto (plan como contrato) → /dev:revisar-plan → aprobación → implementar (sesión principal;
dev:implementador solo en paralelo) → /dev:revisar-cambios → commit con aprobación → /core:traspaso | /core:retro
```

## Memoria del proyecto

Para que nada se pierda entre sesiones y las decisiones se mantengan coherentes en el tiempo (skill `core:memoria`), cada proyecto tiene en su carpeta de documentación (por defecto `docs/`; puede estar fuera de git):

| Qué | Dónde | Regla |
|---|---|---|
| Decisiones | `decisiones/NNNN-slug.md` + índice | Una sola serie (las de peso, «Tipo: ADR»). No se reescriben: se **sustituyen**, para ver cómo se afina el criterio |
| Hallazgos verificados | `hallazgos.md` | Solo se añaden entradas, cada una con evidencia; lo que deja de ser cierto se tacha |
| Notas de trabajo | `notas/<ticket>.md` | Estado actual para retomar: `/core:traspaso` al pausar, `/core:retomar` al volver |
| Glosario y planes | `GLOSSARY.md`, `plans/` | `dev:modelo-dominio`, `dev:arquitecto` |

Las preferencias personales siguen en la auto memory de Claude (local). Los agentes respetan las decisiones vigentes, y `/meta:auditar-proyecto` detecta documentación desfasada.

## Usar el banco en un proyecto

### Proyecto nuevo o existente

1. Copia la plantilla en la raíz del proyecto, sin pisar lo que ya exista:

   ```bash
   cp -rn <ruta-a-ai-bank>/plugins/core/templates/project/. .
   ```

   Si no tienes el banco clonado, crea a mano `.claude/settings.json` con el contenido de `plugins/core/templates/project/.claude/settings.json`. Con los plugins ya instalados, `/core:init-context` crea lo que falte.
2. Ajusta `enabledPlugins` en `.claude/settings.json`. Activa `stack-nestjs` o `stack-react` si el proyecto los usa. Mantén `"enableWorkflows": true`: en algunos planes (p. ej. Pro) los workflows vienen desactivados y, sin ese ajuste, los workflows del banco no existen. Añade un `deny` de lectura por cada `.env` real si no están en la raíz (`Read(./app/.env)`).
3. Abre Claude Code en el proyecto y **acepta la confianza de la carpeta**: sin ella, el marketplace del proyecto se ignora.
4. **Instala los plugins en cada máquina.** `enabledPlugins` los activa, pero no los instala: sin este paso no hay agentes, y Claude trabaja solo, sin plan ni revisores. Hay que repetirlo en cada ordenador y por cada persona:

   ```bash
   claude plugin install core@ai-bank --scope project
   claude plugin install dev@ai-bank --scope project
   claude plugin install meta@ai-bank --scope project
   ```

   Si el marketplace no aparece, añádelo a mano: `/plugin marketplace add QudeCode/ai-bank`. Para un repo privado necesitas credenciales de git ya guardadas (`gh auth login && gh auth setup-git`). Sin clave SSH de GitHub, exporta `CLAUDE_CODE_PLUGIN_PREFER_HTTPS=1`.
5. Rellena el contexto: `/core:init-context`. Analiza el repo, completa `CLAUDE.md` y `.claude/context/*.md`, y te enseña el borrador antes de escribir.
6. Haz commit de `CLAUDE.md` y `.claude/` (`settings.json` y `context/`).

### Frontend: Modern Web Guidance (una vez por ordenador)

Al crear o modificar interfaz, la sesión principal y `dev:implementador` consultan la skill de Google [`modern-web-guidance`](https://github.com/GoogleChrome/modern-web-guidance). Mandan las reglas y los componentes del proyecto. Necesita Node 22 o superior y red. Se instala para tu usuario y sirve en todos los proyectos:

```bash
claude plugin marketplace add GoogleChrome/modern-web-guidance
claude plugin install modern-web-guidance@googlechrome --scope user
```

- **Permiso**: añade `Bash(npx -y modern-web-guidance@latest *)` a `permissions.allow` de `~/.claude/settings.json`. En Windows, también `PowerShell(npx -y modern-web-guidance@latest *)` y `PowerShell(npx.cmd -y modern-web-guidance@latest *)`.
- **Telemetría**: envía a Google las búsquedas y las guías consultadas. Para desactivarla, crea `~/.mwgrc` con `{ "telemetry": false }`.
- **Actualizaciones**: activa AutoUpdate del marketplace `googlechrome` en `/plugin`.

Sin ella, los agentes siguen trabajando y avisan de que falta.

### Comprobar que funciona

- `claude plugin list` muestra `core@ai-bank`, `dev@ai-bank` y `meta@ai-bank` como instalados y activos.
- Al abrir Claude Code en el proyecto aparece un mensaje como este (lo da el hook de inicio de `core`):

  ```
  ai-bank activo (core, dev, meta). Modo de trabajo: 1 plan → 2 revisión del plan → 3 tu aprobación →
  4 implementar → 5 verificar y revisar → 6 tu aprobación del commit → 7 cierre (traspaso/retro).
  Dime qué quieres hacer en lenguaje normal: yo te iré diciendo en qué paso estamos y qué necesito de ti.
  ```

- Pregunta «¿cómo trabajamos?»: debe explicarte el flujo con la tabla de agentes. Después pide cualquier cambio en lenguaje normal; cada respuesta dirá en qué paso estáis («Paso N de 7»).

## Cómo se trabaja

No hace falta conocer los agentes: hablas con la sesión principal (el **coordinador**) y ella los lanza.

| Paso | Qué pasa | Qué haces tú |
|---|---|---|
| 1 Plan | `dev:arquitecto` escribe el plan como contrato | Respondes las preguntas que solo tú puedes decidir |
| 2 Revisión del plan | `/dev:revisar-plan`: 4 revisores buscan huecos (explicar, adversario, reutilización, concreción) | Ves la tabla de objeciones y cómo se resolvió cada una |
| 3 Aprobación | — | Apruebas el plan |
| 4 Implementar | La sesión principal (o `dev:implementador` en paralelo) | — |
| 5 Verificar y revisar | `/dev:revisar-cambios`: verificador + revisores de corrección, calidad y UX | Ves qué cambió, cómo se verificó y qué dijeron los revisores |
| 6 Commit | Solo con tu aprobación | Lo apruebas |
| 7 Cierre | «Lo dejo aquí» → `/core:traspaso`; «sigamos con…» → `/core:retomar`; al terminar, `/core:retro` | — |

Los cambios pequeños se saltan el plan y pasan un revisor directo; el coordinador lo dice. «Sigue» o «vale» autorizan solo el paso que te propuso.

## Problemas frecuentes

| Síntoma | Causa | Arreglo |
|---|---|---|
| No sale el mensaje de inicio y Claude implementa sin plan | Plugins activados pero no instalados en esta máquina | Paso 4. La plantilla de `CLAUDE.md` hace que el coordinador te lo diga |
| El marketplace no aparece | No aceptaste la confianza de la carpeta | Reabre Claude Code y acéptala, o `/plugin marketplace add QudeCode/ai-bank` |
| «No existe el workflow `dev:revisar-plan`» | Falta `"enableWorkflows": true` | Añádelo en `.claude/settings.json` |
| El verificador dice «Bloqueado: sin permiso para ejecutar…» | Los agentes de un workflow no pueden pedir permiso | Añade el comando a `permissions.allow` (lo hace `/core:init-context`) |
| Muchos avisos de permiso al rellenar el contexto | Claude Code protege `.claude/`: un aviso por fichero | Acéptalos; es una vez por proyecto |
| Error del hook de inicio | No hay `node` en el `PATH` | Instala Node.js (el hook es un script `.mjs`) |

### Actualizar

- La plantilla activa `autoUpdate` para `ai-bank`: los plugins se actualizan solos al arrancar cuando sube su versión.
- A mano: `/plugin marketplace update ai-bank` o `claude plugin update dev@ai-bank`.
- Si la actualización automática falla en un repo privado, revisa las credenciales de git.

## Ciclo de mejora

```
proyecto ─ uso ─► el agente propone «Propuestas para el contexto» ─► (apruebas) ─► .claude/context/<agente>.md
   └─ /core:retro ─► específico → contexto del proyecto
                 └─► generalizable → issue en QudeCode/ai-bank con la etiqueta `propuesta`
banco ─ /core:promocionar ─► cambio + eval de regresión ─► claude plugin eval + guardian ─► bump de versión ─► «cierra #N»
proyectos ─ autoUpdate ─► reciben la mejora
```

- **Específico**: lo mejoran los propios agentes al trabajar, con tu aprobación, y `/core:retro` al cerrar.
- **Común**: solo cambia en este repo. `/core:promocionar` acepta propuestas vistas en ≥2 proyectos o que documentan un fallo real, las convierte en evals para que no vuelvan a fallar, sube la versión y cierra el issue.
- **Auditoría**: `/meta:auditar-proyecto` detecta contexto, memoria y skills del proyecto desactualizados, duplicados o falsos frente al código.

## Coste

El gasto sigue al tamaño y al riesgo del cambio: cada agente de un workflow tiene su modelo fijado y los workflows de revisión trabajan por niveles (`ligero`, `normal`, `completo`). Reglas en `docs/conventions.md` («Coste proporcional»); definición de los niveles en la skill `core:orquestacion` («Coste»).

Preparación del repo del banco (una vez): `gh label create propuesta --repo QudeCode/ai-bank --description "Propuesta de mejora desde un proyecto"`.

## Desarrollar el banco

```bash
node scripts/comprobar.mjs --base main           # reglas de conventions.md y versiones (lo mismo que la CI)
claude plugin validate .                         # marketplace
claude plugin validate plugins/<plugin>          # cada plugin
claude --plugin-dir plugins/core --plugin-dir plugins/dev --plugin-dir plugins/meta   # probar sin instalar
claude plugin eval plugins/<plugin> --runs 1 --scaffold --no-publish --allow-tools Write Edit Workflow Bash   # evals (consumen tokens)
```

La CI (`.github/workflows/validar.yml`) ejecuta el comprobador y `claude plugin validate` en cada PR. Qué cambia en cada versión: [`CHANGELOG.md`](CHANGELOG.md).

Las reglas para escribir agentes, skills, workflows y evals están en [`docs/conventions.md`](docs/conventions.md). Cómo se llegó a este diseño: [`docs/analysis.md`](docs/analysis.md) y [`docs/comparativa.md`](docs/comparativa.md).

## Estructura

```
.claude-plugin/marketplace.json
plugins/<plugin>/.claude-plugin/plugin.json  agents/  skills/  workflows/  hooks/  templates/  evals/
plugins/core/templates/project/   plantilla de proyecto: CLAUDE.md, .claude/settings.json, .claude/context/<agente>.md, docs/
docs/                     analysis.md, comparativa.md, conventions.md
.github/ISSUE_TEMPLATE/   propuesta.md
```

`myagents/` es material en bruto local (ignorado por git; contiene datos que no deben publicarse).

## Créditos

`dev:diseno-codigo` y `dev:modelo-dominio` son síntesis propias inspiradas en:
- *A Philosophy of Software Design* (J. Ousterhout), *Refactoring* (M. Fowler), *Clean Code* (R. C. Martin) y *Working Effectively with Legacy Code* (M. Feathers);
- las skills `clean-code`, `refactoring-patterns` y `software-design-philosophy` de wondelai (MIT);
- las skills públicas `codebase-design`, `domain-modeling` e `improve-codebase-architecture` (vocabulario de módulos profundos, glosario y ADR).

No se copia su texto.

## Licencia

[MIT](LICENSE).
