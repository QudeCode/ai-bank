# Cambios

Qué recibe un proyecto cuando `autoUpdate` instala una versión nueva. Una entrada por versión de plugin,
la más reciente arriba.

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
