---
name: memoria
description: Memoria y documentación viva del proyecto — dónde se apunta cada cosa (decisiones, hallazgos verificados, estado del trabajo entre sesiones, glosario, planes) y cómo se mantiene coherente en el tiempo. Úsala al tomar o cambiar una decisión, al descubrir algo que costó averiguar o que contradice la documentación, al pausar o retomar trabajo, y antes de proponer algo que pueda chocar con lo ya decidido.
---

# Memoria del proyecto

Cada sesión empieza sin memoria. Lo que no esté escrito en el sitio adecuado se pierde o se vuelve a discutir. Cada tipo de dato tiene **un solo sitio**.

**Qué modo toca.** Si el `CLAUDE.md` del proyecto tiene la sección «Seguimiento (Backlog.md)», lo de abajo. Si no la tiene, [modo docs/](references/modo-docs.md): otras rutas y formatos, los mismos principios. Ahí **no ejecutes nunca `backlog`**, aunque exista `backlog/`. No mezcles los dos.

| Qué | Dónde | Quién escribe |
|---|---|---|
| Reglas y comandos | `CLAUDE.md` | Usuario (Claude propone) |
| Lo que necesita un rol | `.claude/context/<agente>.md` | Usuario (los agentes proponen) |
| **Plan, avance y traspaso** | La tarea del tablero | Coordinador |
| **Elección que solo afecta a una tarea** | Preguntas y respuestas de la tarea | Coordinador; responde el usuario |
| **Decisiones** | `backlog/decisions/` | Coordinador propone, **el usuario acepta** |
| **Hallazgos verificados** | `backlog/docs/hallazgos/`, uno por documento, etiqueta `hallazgo` | Coordinador, avisando |
| Glosario | `backlog/docs/` , documento «Glosario», etiqueta `glosario` (skill `dev:modelo-dominio`) | Coordinador propone |
| Diseño, arquitectura, operación | `backlog/docs/<carpeta>/` | Coordinador |
| Preferencias personales | auto memory de Claude (local, no va al proyecto) | Claude |

Idioma: el de la línea «Backlog y documentación» del `CLAUDE.md`; sin ella, el que ya use la documentación. Comandos: skill `core:backlog`. Los subagentes no escriben nada de esto: lo devuelven en su entrega. Para leer sin CLI: `Grep` sobre `backlog/decisions/` y `backlog/docs/`; la cabecera de cada fichero lleva su `id`, `status` y, si aplica, `superseded_by`.

## Decisiones

- **Se registra** cuando se eligió entre alternativas reales y **rige trabajo futuro**: alguien podría proponer la contraria más adelante. Si solo afecta a una tarea, se queda en ella. No se registra lo obvio ni lo que el código ya dice.
- **Estados**: `proposed` → `accepted` → `superseded`; o `rejected`. Claude solo propone; se acepta cuando el usuario lo dice.
- **No se reescriben ni se borran.** Para cambiar de criterio se propone otra que la sustituya; la anterior sigue vigente hasta que el usuario acepta la nueva. Así se ve cómo se ha ido afinando el criterio.
- **Antes de proponer** un plan o un cambio, busca las vigentes (`accepted`) que le afecten. Si lo que propones contradice una, dilo y propón sustituirla. No la ignores.

## Hallazgos verificados

- Se añade uno cuando algo costó más de unos minutos averiguarlo, contradice la documentación o lo que se creía, o describe el comportamiento real de un sistema externo.
- Contenido, breve: **Evidencia** (cómo se comprobó), **Contradice** (o «—») y **Consecuencia** (qué hacer o evitar, y dónde afecta). El título dice qué se verificó.
- Si deja de ser cierto, no se reescribe: añade al principio «**Superado** (fecha, motivo)» y archívalo.
- Las trampas que afectan a todo el trabajo se resumen además en los Gotchas del `CLAUDE.md` o del contexto, con un enlace al hallazgo.

## Estado del trabajo entre sesiones

La tarea es la nota de traspaso. Al pausar, sus notas se reescriben y dicen: hecho, pendiente, **siguiente paso** concreto, ficheros sin commit y rama. Es el estado actual, no un diario: conserva la aprobación del plan y la evidencia, y resume el resto.

## La documentación sigue al código

Un cambio que deja desfasado un documento (diagrama, glosario, decisión, hallazgo, `CLAUDE.md`) lo actualiza **en el mismo paso**. Si no se puede, se apunta como pendiente en la tarea.

## Gotchas

- Una decisión editada «para afinarla» borra el porqué original. Sustitúyela.
- Copiar una decisión en `CLAUDE.md` crea dos fuentes. `CLAUDE.md` enuncia la regla en una línea y enlaza la decisión.
- Que exista `backlog/` no significa que el proyecto use este modo: manda la sección del `CLAUDE.md`.
- El tablero está en git: nunca datos personales, secretos ni datos de clientes en tareas, comentarios o documentos.
- Las reglas de autoría del proyecto (p. ej. no mencionar herramientas de IA en lo que llega al repo) aplican también al tablero. Si las hay, usa un `@autor` neutro.
