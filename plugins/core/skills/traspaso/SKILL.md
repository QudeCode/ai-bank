---
name: traspaso
description: Al pausar o terminar una sesión, deja el trabajo listo para retomarlo en otro chat — actualiza la tarea del tablero (o la nota de trabajo, sin tablero), registra los hallazgos verificados y propone las decisiones tomadas en la sesión — y comprueba que la documentación sigue al código. Úsala antes de cerrar un chat con trabajo a medias o al terminar un ticket.
argument-hint: "[tarea o rama]"
---

# Traspaso

Sigue la skill `core:memoria`, que dice qué modo toca. **Estos pasos son para proyectos con tablero**; los comandos están en `core:backlog`. Sin tablero, sigue en su lugar «Pasos · Traspaso» del [modo docs/](../memoria/references/modo-docs.md) y no ejecutes `backlog`.

## Pasos

1. **Qué trabajo es**: `$ARGUMENTS`, la tarea en `In Progress` o la rama actual. Si hubo trabajo no trivial sin tarea, créala.
2. **Recoge de la sesión**:
   - qué se hizo y qué falta;
   - el siguiente paso concreto;
   - rama, pasos del plan ya guardados en su commit y ficheros sin commit (`git status --short`) y por qué. Un paso terminado y en verde se guarda antes de traspasar; uno a medias no se guarda como terminado: se anota qué le falta;
   - preguntas abiertas.

   Recoge también:
   - **decisiones**: lo que el usuario decidió o eligió entre alternativas;
   - **hallazgos**: lo que costó averiguar o contradijo la documentación, con su evidencia.
3. **Hallazgos**: regístralos y dilo en el resumen.
4. **Decisiones**:
   - Busca primero si ya existen o si sustituyen a alguna.
   - Las que solo afectan a esta tarea se quedan en sus preguntas y respuestas.
   - El resto, como propuesta, diciendo a cuál sustituiría si aplica, y enséñaselas al usuario. Solo cuando él lo diga pasan a aceptadas y se sustituye la anterior.
5. **La documentación sigue al código**: comprueba si el trabajo de la sesión dejó desfasado algún documento (diagramas, glosario, `CLAUDE.md`, contexto, decisiones). Actualízalo o apúntalo como pendiente en la tarea.
6. **Reescribe las notas de la tarea**: hecho, pendiente, siguiente paso, sin commit, rama; conserva la aprobación del plan y la evidencia. Es el estado actual, no un diario. Las preguntas abiertas se registran como preguntas de la tarea, no en las notas. Guarda la tarea, los hallazgos, las decisiones y los documentos en un commit pequeño propio, en la rama de la tarea y según la política de commits del proyecto. Si ya está fusionada, no hagas commit en la principal: enseña los cambios y pregunta dónde guardarlos.
   La tarea se queda en el estado que le toca: `In Progress` si está a medias, `Review` si espera al usuario. **Traspasar no es cerrar**: no la pases a `Done`.
7. **Resumen al usuario**:
   - tarea actualizada, su estado y lo que espera de él;
   - hallazgos añadidos;
   - decisiones propuestas o aceptadas;
   - documentos actualizados o pendientes;
   - la frase exacta para retomar: `/core:retomar <tarea>`.

## Gotchas

- Si se descartó código, comprueba que las notas describen el código confirmado y no el descartado (sobre todo si la documentación está fuera de git).
- Si el proyecto prohíbe mencionar herramientas de IA en lo que llega al repo y la documentación está dentro de git, nada de lo que escribas lo menciona.
