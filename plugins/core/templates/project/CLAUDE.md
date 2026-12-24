# <Proyecto>

<!--
Plantilla del banco ai-bank. Se carga en CADA sesión y en cada subagente: mantenla corta (<200 líneas).
Solo lo que Claude no puede deducir leyendo el repo. Nada de describir la estructura de carpetas ni el stack evidente.
Lo que solo necesita un rol va en .claude/context/<agente>.md; el conocimiento extenso, en una skill del proyecto (.claude/skills/).
Borra estos comentarios y las secciones que no apliquen.
-->

<Una frase: qué es y para quién.>

## Comandos
<!-- Los que un agente necesita para comprobar su trabajo. Es la sección más útil de este fichero. -->
- Instalar: ``
- Tipos: ``
- Lint: ``
- Tests: ``
- Build: ``

## Reglas duras
<!-- Lo que no se hace nunca en este proyecto y por qué (en una línea). -->
- 

## Reglas sin excepción (candidatas a hook)
<!-- Las que no pueden fallar ni una vez. Cada una debería acabar en un hook o en permissions.deny de .claude/settings.json; aquí se listan mientras tanto. -->
- No leer `.env*` (ya está en permissions.deny).

## Preferencias (ai-bank)
<!-- SIN ELEGIR: son los valores por defecto. Los elige el usuario con /core:preferencias, que quita esta marca. No cambies el título ni los nombres de las líneas. -->
- **Código**: inglés (identificadores, comentarios, archivos, carpetas, rutas, tablas y columnas).
- **Mensajes de commit**: inglés, con Conventional Commits.
- **Backlog y documentación**: inglés, títulos y contenido.
- **Interfaz**: <!-- PENDIENTE: idioma de los textos que ve el usuario final. Sin interfaz, borra la línea. -->
- **Commits**: sin preguntar, uno por paso del plan, en la rama de la tarea y con la verificación en verde. Los subagentes nunca hacen commit.
- **Fusión**: a `main`, cuando la aprueba el usuario. Commit de fusión (`--no-ff`), sin squash.
- **Firma**: se permite `Co-Authored-By` de Claude.
- **Ante una duda** que solo decide el usuario: pregunta en la tarea y sigue con otra ya aprobada e independiente.
- **Encadenar tareas**: sí, si están aprobadas.
- **Piden permiso siempre**: fusionar, push, reescribir el historial, borrar datos y desplegar.
- **Rigor**: proporcional al cambio.

## Seguimiento (Backlog.md)
<!-- El título de esta sección activa el modo tablero del banco: no lo cambies. -->
- El trabajo se lleva en el tablero (`backlog/`, CLI `backlog`): una tarea por incremento que el usuario pueda probar, con su plan, criterios de aceptación, preguntas y evidencia. Fases: milestones. Comandos y reglas: skill `core:backlog`.
- Estados: `To Do` → `In Progress` → `Review` → `Done`. **Solo el usuario da una tarea por hecha.**
- Escribe en el tablero la sesión principal, con el CLI; los subagentes solo lo leen.
- El usuario lo ve con `backlog browser`.

## Documentación
<!-- Qué se escribe y cuándo: skill core:memoria. -->
- Decisiones: `backlog/decisions/`. Antes de proponer algo, comprueba las vigentes (`accepted`).
- Hallazgos verificados: `backlog/docs/hallazgos/`. Léelos antes de fiarte de la documentación externa.
- Glosario, diseño, arquitectura y operación: `backlog/docs/`.
- La documentación se actualiza en el mismo paso que el código que describe.

## Modo de trabajo (ai-bank)
La sesión principal es el **coordinador**: habla con el usuario, planifica, delega revisiones y hace los commits. Flujo de una feature (detalle en la skill `core:orquestacion`, cárgala antes de actuar):
1. Tarea en el tablero y plan como contrato con `dev:arquitecto`; las decisiones del usuario, con opción recomendada.
2. Revisión del plan: `/dev:revisar-plan` (4 revisores con ojos limpios). Enseña al usuario la tabla de objeciones y cómo se resolvió cada una.
3. Aprobación del usuario del plan, sus pasos y los criterios de aceptación.
4. Implementar en la rama de la tarea, con un commit por paso (sesión principal; `dev:implementador` solo para trabajo en paralelo).
5. `/dev:revisar-cambios`: verificador + revisores de corrección, calidad y UX. Arreglar, volver a verificar y pasar la tarea a `Review`.
6. Enseñar qué cambió, cómo se verificó y cómo probarlo; `Done` y la fusión, solo cuando el usuario acepta. Cómo, según «Preferencias (ai-bank)».
7. Al pausar: `/core:traspaso`; al volver: `/core:retomar`; al cerrar: `/core:retro`.

Guía al usuario en cada respuesta: en qué paso estás, qué encontraron los agentes y qué necesitas de él. Cambios pequeños: sin plan, con un revisor directo.

**Si no ves los agentes `dev:*` o la herramienta `Workflow`**, los plugins no están instalados o activos: díselo al usuario antes de nada (`claude plugin install core@ai-bank --scope project`, ídem `dev` y `meta`, y reiniciar) en vez de trabajar sin ellos.

Los agentes de `ai-bank` leen su contexto en `.claude/context/<agente>.md`, y las reglas de este fichero mandan sobre su método. Memoria: skill `core:memoria`.
