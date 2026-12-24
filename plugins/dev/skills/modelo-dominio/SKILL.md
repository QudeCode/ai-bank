---
name: modelo-dominio
description: Construye y afina el modelo de dominio de un proyecto mientras se diseña — glosario de términos y decisiones de peso (ADR, dentro de las decisiones de core:memoria). Úsala cuando se discuten o cambian términos del dominio, aparece un término ambiguo, se decide algo difícil de revertir o hay que escribir o editar el glosario o un ADR. Para solo leer el glosario no hace falta.
---

# Modelo de dominio

Disciplina activa: cuestionar términos, inventar escenarios límite y apuntar el glosario y las decisiones en cuanto cristalizan.

## Dónde va

- **El sitio lo dice `core:memoria`**: con tablero, el documento «Glosario» de `backlog/docs/` y las decisiones de `backlog/decisions/`; en modo `docs/`, `<docs>/GLOSSARY.md` y `<docs>/decisiones/`, con los ADR marcados «Tipo: ADR».
- **Varios contextos**: un mapa con la lista de contextos, dónde vive cada uno y cómo se relacionan (documento «Mapa de glosarios», o `GLOSSARY-MAP.md` en modo `docs/`). Cada contexto tiene su glosario; las decisiones siguen en la serie única, indicando el contexto en el título.
- Crea los ficheros **solo cuando haya algo que escribir**.
- Si el contexto del proyecto (`.claude/context/`) dice otra ubicación, manda esa.

## Durante la conversación

- **Contrasta con el glosario**: si se usa un término en otro sentido, dilo en el momento («el glosario define *cancelación* como X; aquí parece Y, ¿cuál es?»).
- **Afina el lenguaje vago**: propone un término canónico («¿*cuenta* es el Cliente o el Usuario?»).
- **Escenarios concretos**: inventa casos límite que obliguen a precisar la frontera entre conceptos.
- **Contrasta con el código**: si lo que se afirma no coincide con lo que hace el código, señálalo.
- **Actualiza el glosario en el momento** en que un término queda resuelto; no lo dejes para el final.

## Formato del glosario

```md
# <Contexto>

<Una o dos frases: qué es y para qué existe.>

## Lenguaje

**Pedido**:
<Qué es, en una o dos frases.>
_En el código_: Order
_Evitar_: compra, transacción
```

- Opina: si hay varias palabras para lo mismo, elige una y lista las demás en *Evitar*.
- **En el código**: el nombre único del concepto, en el idioma del código que fija el `CLAUDE.md`. Imprescindible si se habla en un idioma y se programa en otro: sin él, *serie* acaba siendo `set`, `series` y `round`. Si coinciden, omite la línea.
- Define qué **es**, no qué hace.
- Solo términos propios de este dominio. Los conceptos generales de programación no van.
- Sin más detalles de implementación: es un glosario, no una especificación.

## ADR

Ofrece un ADR solo si se cumplen las tres condiciones:

1. **Difícil de revertir**.
2. **Sorprendente sin contexto**: alguien se preguntará «¿por qué así?».
3. **Fruto de un compromiso real** entre alternativas.

Se registra como una decisión más, según `core:memoria`: contexto, decisión, alternativas descartadas y consecuencias. Con tablero no lleva marca aparte: toda decisión de `backlog/decisions/` rige el proyecto, y lo que solo afecta a una tarea se queda en ella. Si el proyecto ya tiene `docs/adr/`, se sigue usando esa carpeta y se declara en `CLAUDE.md`.

Merecen un ADR:
- la forma de la arquitectura;
- la integración entre contextos;
- tecnologías con dependencia fuerte;
- límites de responsabilidad (también los «no»);
- desviaciones deliberadas de lo obvio;
- restricciones invisibles en el código;
- alternativas rechazadas por motivos no evidentes.

## Gotchas

- Un ADR no se reabre sin un motivo nuevo. Quien proponga algo que un ADR descartó debe citarlo.
- No conviertas el glosario en documentación del código: se queda pequeño o deja de leerse.
