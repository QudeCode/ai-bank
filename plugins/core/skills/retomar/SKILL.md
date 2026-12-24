---
name: retomar
description: Al empezar una sesión sobre un trabajo ya empezado, reconstruye dónde se quedó — tarea del tablero (o nota de trabajo, sin tablero), plan, preguntas respondidas, decisiones relacionadas, git log y git status — y propone el siguiente paso. Úsala al abrir un chat nuevo para continuar un trabajo o cuando el usuario pregunte por dónde vais.
argument-hint: "[tarea o rama]"
---

# Retomar

Sigue la skill `core:memoria`, que dice qué modo toca. **Estos pasos son para proyectos con tablero**; los comandos están en `core:backlog`. Sin tablero, sigue en su lugar «Pasos · Retomar» del [modo docs/](../memoria/references/modo-docs.md) y no ejecutes `backlog`.

## Pasos

1. **Qué trabajo es.** `$ARGUMENTS` si lo hay; si no, lo que esté en `In Progress`, y la rama actual (`git branch --show-current`). Míralo con `backlog task list`, que lee todas las ramas: el aviso de inicio solo ve la abierta. Si el trabajo está en otra rama, dilo y cámbiate a ella con el árbol limpio. Mira también:
   - lo que espera al usuario en `Review`: recuérdaselo antes de abrir trabajo nuevo;
   - las preguntas abiertas y si alguna ya tiene respuesta;
   - si hay varias candidatas, pregunta cuál;
   - si no hay ninguna, dilo, reconstruye desde git y enseña lo que está listo para empezar.
2. **Lee**, solo lo necesario:
   - la tarea: criterios, plan, notas, preguntas y comentarios;
   - las decisiones y documentos que enlaza;
   - las decisiones y hallazgos posteriores a su última actualización.
3. **Contrasta con git**:
   - `git status --short`;
   - `git log --oneline <base>..<rama de la tarea>` (la base es la principal o la rama de la que parte), para saber qué pasos del plan ya tienen su commit; sin rama propia, desde esa fecha (o los 10 últimos);
   - `git stash list`.

   Señala en qué no coincide git con la tarea: commits que no recoge, ficheros «sin commit» que ya no lo están, cambios no explicados, tareas que el usuario movió en el tablero.
4. **Resume**, en 10 líneas como máximo:
   - dónde lo dejaste;
   - qué cambió desde entonces;
   - el **siguiente paso** concreto;
   - las preguntas abiertas que bloquean.
5. Si la tarea está desfasada, propone el texto corregido. Escríbelo solo si el usuario lo aprueba.

No empieces a implementar: espera a que el usuario confirme el siguiente paso.

## Gotchas

- El usuario no suele dar el ID («sigamos con lo de los préstamos»): búscala en el tablero y, si encajan varias, pregunta cuál.
- Si la tarea y git no coinciden sobre el **código**, manda git: las notas se escribieron antes. Sobre el **estado**, manda el tablero: si el usuario movió una tarea a `Done`, está aceptada.
- Tras retomar, di en qué paso del flujo de `core:orquestacion` estáis («Paso N de 7»): es lo que el usuario necesita para decidir.
