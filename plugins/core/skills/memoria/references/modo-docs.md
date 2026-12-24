# Modo docs/ (proyectos sin tablero)

Para los proyectos cuyo `CLAUDE.md` **no** tiene la sección «Seguimiento (Backlog.md)». Se conserva hasta que migren; en los nuevos se usa `core:backlog`. Aquí el trabajo no tiene tarea: donde otra pieza del banco diga «la tarea», son el plan y la nota de trabajo.

**No ejecutes nunca `backlog` en este modo.** Si el proyecto tiene un `backlog/` propio, lo lleva a su manera, y la 2.x convierte los datos de la 1.x en su primer uso, aunque solo sea para leer.

| Qué | Dónde | Quién escribe |
|---|---|---|
| Decisiones | `<docs>/decisiones/NNNN-slug.md` + índice `README.md` | Claude propone, **el usuario acepta** |
| Hallazgos verificados | `<docs>/hallazgos.md` | Claude, avisando |
| Notas de trabajo | `<docs>/notas/<ticket-o-rama>.md` | Claude |
| Glosario | `<docs>/GLOSSARY.md` (skill `dev:modelo-dominio`) | Claude propone |
| Planes, con su definición de hecho | `<docs>/plans/<slug>.md` (agente `dev:arquitecto`) | Claude |

`<docs>` es la carpeta que declara el `CLAUDE.md` (sección «Documentación»); por defecto, `docs/`. Puede estar **fuera de git**: entonces descartar código no la revierte, y hay que comprobar que sigue describiendo el código confirmado.

## Reglas · Decisiones

- **Se registra** una decisión cuando:
  - se eligió entre alternativas reales y alguien podría proponer la contraria más adelante;
  - o el usuario la toma explícitamente («haz X, no Y»).

  No se registra lo obvio ni lo que el código ya dice por sí solo.
- Las decisiones de peso (difíciles de revertir, sorprendentes sin contexto y fruto de un compromiso real) llevan la marca **ADR**. Van en la misma serie: una sola fuente.
- **Estados**: `propuesta` → `aceptada` → `sustituida por NNNN` u `obsoleta`. Claude solo escribe `propuesta`; pasa a `aceptada` cuando el usuario la acepta.
- **No se reescriben ni se borran.** Para cambiar de criterio, se crea una decisión nueva con «Sustituye a NNNN» y en la vieja solo se cambia el estado. Así se ve cómo se ha ido afinando el criterio.
- **El índice** (`decisiones/README.md`) se actualiza en el mismo paso: número, título, estado y fecha.
- **Antes de proponer** un plan o un cambio, busca las decisiones vigentes que le afecten. Si lo que propones contradice una, dilo explícitamente y propón sustituirla. No la ignores.

## Reglas · Hallazgos verificados

- Se añade un hallazgo cuando algo:
  - costó más de unos minutos averiguarlo;
  - contradice la documentación o lo que se creía;
  - o describe el comportamiento real de un sistema externo.
- **Solo se añade, nunca se reescribe.** Cada entrada lleva fecha, lo verificado, la **evidencia** (cómo se comprobó) y qué contradice.
- Si deja de ser cierto, se marca «~~superado~~ (fecha, motivo)». No se borra.
- Las trampas que afectan a todo el trabajo se resumen además en los Gotchas del `CLAUDE.md` o del contexto, con un enlace al hallazgo.

## Reglas · Notas de trabajo

- Una por ticket o rama. Son el **estado actual**, no un diario: se reescriben, no se añaden entradas.
- Contienen: objetivo, hecho, pendiente, **siguiente paso**, ficheros sin commit, preguntas abiertas y enlaces (plan, decisiones).
- Se actualizan al pausar (`/core:traspaso`) y se leen al volver (`/core:retomar`).
- Al cerrar el ticket, la nota se mueve a `notas/archivo/` con un resumen de tres líneas.

## Pasos · Flujo de una feature

Es el de `core:orquestacion`, con estas diferencias:
- **Plan**: `dev:arquitecto` escribe el fichero directamente, en la ruta que diga el contexto del proyecto o en `<docs>/plans/<slug>.md`, con su definición de hecho. No hay tarea ni criterios que cargar.
- **Workflows**: `{ plan: "<ruta>", nivel }` en lugar de `tarea`.
- **Dudas del usuario**: en el chat y, si quedan abiertas, en «Preguntas abiertas» de la nota.
- **Rama y commits**: igual que con tablero, un commit por paso del plan en su propia rama. Lo que allí va a la tarea, aquí va a la nota.
- **Tras verificar** no hay `Review` ni `Done`: enseña el resultado y pregunta si lo acepta y lo fusionas.

## Pasos · Retomar

1. **Qué trabajo es.** El argumento si lo hay; si no, la rama actual (`git branch --show-current`) y el ticket que contenga su nombre. Busca `<docs>/notas/<ticket-o-rama>.md`. Si no existe, mira `<docs>/notas/`: con varias candidatas, pregunta cuál; sin ninguna, dilo y reconstruye desde git y el plan.
2. **Lee**, solo lo necesario: la nota; el plan que enlaza; las decisiones que enlaza y las del índice posteriores a la nota; las entradas de `hallazgos.md` posteriores.
3. **Contrasta con git**: `git status --short`, `git log --oneline <base>..<rama>` (sin rama propia, desde la fecha de la nota o los 10 últimos) y `git stash list`. Señala en qué no coincide con la nota. Si no coinciden, manda git.
4. **Resume** en 10 líneas como máximo: dónde lo dejaste, qué cambió, el **siguiente paso** concreto y las preguntas que bloquean.
5. Si la nota está desfasada, propone el texto corregido. Escríbelo solo si el usuario lo aprueba.

No empieces a implementar: espera a que el usuario confirme el siguiente paso, y di en qué paso del flujo estáis.

## Pasos · Traspaso

1. **Qué trabajo es**: el argumento o la rama actual. La nota es `<docs>/notas/<ticket-o-rama>.md`.
2. **Recoge de la sesión**: qué se hizo y qué falta, el siguiente paso, ficheros sin commit y por qué, preguntas abiertas, decisiones del usuario y hallazgos con su evidencia.
3. **Hallazgos**: añádelos a `<docs>/hallazgos.md` y dilo en el resumen.
4. **Decisiones**: busca en el índice si ya existen o si sustituyen a alguna. Redáctalas con estado `propuesta` y enséñaselas al usuario. Al aceptarlas: estado `aceptada`, índice al día y, si sustituyen a otra, la vieja pasa a `sustituida por NNNN`.
5. **La documentación sigue al código**: actualiza lo que quedó desfasado o apúntalo como pendiente en la nota.
6. **Reescribe la nota entera**, con su formato. Si el ticket está cerrado, archívala.
7. **Resumen al usuario**: nota, hallazgos, decisiones, documentos y la frase exacta para retomar (`/core:retomar <ticket>`).

## Formato · Decisión — `<docs>/decisiones/NNNN-slug.md`

Número: el siguiente libre de 4 cifras. Slug: kebab-case corto.

```md
# NNNN · <Título corto de la decisión>

Estado: propuesta | aceptada | sustituida por [NNNN](NNNN-slug.md) | obsoleta
Fecha: AAAA-MM-DD · Tipo: decisión | ADR
Sustituye a: [NNNN](NNNN-slug.md)   <!-- solo si aplica -->

## Contexto
<!-- Qué problema o situación obliga a decidir. 1-4 frases. -->

## Decisión
<!-- Qué se decide, en presente: "Se usa X para Y". -->

## Alternativas descartadas
<!-- Solo las reales, con el motivo en una línea. Borra la sección si no hubo. -->

## Consecuencias
<!-- Qué cambia, qué queda prohibido o que hay que vigilar. Borra la sección si no aporta. -->
```

Índice — `<docs>/decisiones/README.md`:

```md
# Decisiones

| Nº | Decisión | Estado | Fecha |
|---|---|---|---|
| [0001](0001-slug.md) | <título> | aceptada · ADR | AAAA-MM-DD |
```

## Formato · Hallazgo — `<docs>/hallazgos.md` (solo se añaden entradas)

```md
### AAAA-MM-DD · <Qué se verificó, en una línea>
- **Evidencia:** <cómo se comprobó: comando, log, prueba en el entorno real, captura>
- **Contradice:** <documentación o creencia previa> <!-- o «—» -->
- **Consecuencia:** <qué hay que hacer o evitar; dónde afecta (ficheros, módulos)>
```

Cuando deja de ser cierto, la línea del título pasa a ser: `### ~~AAAA-MM-DD · …~~ (superado AAAA-MM-DD: <motivo>)`.

## Formato · Nota de trabajo — `<docs>/notas/<ticket-o-rama>.md` (se reescribe entera)

```md
# <ticket o rama> · <título>

Actualizada: AAAA-MM-DD · Rama: <rama> · Plan: [<slug>](../plans/<slug>.md)

## Objetivo
## Hecho
## Pendiente
## Siguiente paso
<!-- Lo primero que hay que hacer al retomar, concreto. -->
## Sin commit
<!-- Ficheros modificados y por qué siguen así. -->
## Preguntas abiertas
## Decisiones y hallazgos de este trabajo
<!-- Enlaces a decisiones/NNNN y a entradas de hallazgos.md. -->
```

Al cerrar el ticket: se mueve a `notas/archivo/` y se sustituye su contenido por un resumen de tres líneas más los enlaces.
