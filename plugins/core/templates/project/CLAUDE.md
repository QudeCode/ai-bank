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

## Git
<!-- Rama principal, convención de ramas y de mensajes de commit, y si Claude puede hacer commit/push sin preguntar. -->
- Rama principal: ``
- Commits: solo con aprobación explícita del usuario. Los subagentes nunca hacen commit.
- Formato del mensaje: ``
- Autoría: <!-- p. ej. «todo lo que llega al repo es del propietario: nunca mencionar herramientas de IA (ni trailers Co-Authored-By, ni notas, ni comentarios)», o lo contrario. -->

## Documentación
<!-- Carpeta de documentación del proyecto (<docs>). Por defecto docs/. Si está fuera de git a propósito, dilo: descartar código no la revierte. Formatos y reglas: skill core:memoria. -->
- Carpeta: `docs/` <!-- dentro | fuera de git -->
- Decisiones: `docs/decisiones/` (índice en `README.md`). Antes de proponer algo, comprueba las vigentes.
- Hallazgos verificados: `docs/hallazgos.md`. Léelos antes de fiarte de la documentación externa.
- Notas de trabajo: `docs/notas/<ticket>.md`. Al empezar, `/core:retomar`; al pausar, `/core:traspaso`.
- Glosario: `docs/GLOSSARY.md`. Planes: `docs/plans/`.
- La documentación se actualiza en el mismo paso que el código que describe.

## Idioma
<!-- Idioma de código, comentarios, commits y respuestas. -->

## Modo de trabajo (ai-bank)
La sesión principal es el **coordinador**: habla con el usuario, planifica, delega revisiones y hace los commits. Flujo de una feature (detalle en la skill `core:orquestacion`, cárgala antes de actuar):
1. Plan como contrato con `dev:arquitecto`; las decisiones del usuario, con opción recomendada.
2. Revisión del plan: `/dev:revisar-plan` (4 revisores con ojos limpios). Enseña al usuario la tabla de objeciones y cómo se resolvió cada una.
3. Aprobación del usuario.
4. Implementar (sesión principal; `dev:implementador` solo para trabajo en paralelo).
5. `/dev:revisar-cambios`: verificador + revisores de corrección, calidad y UX. Arreglar y volver a verificar.
6. Enseñar qué cambió y cómo se verificó; commit solo con aprobación.
7. Al pausar: `/core:traspaso`; al volver: `/core:retomar`; al cerrar: `/core:retro`.

Guía al usuario en cada respuesta: en qué paso estás, qué encontraron los agentes y qué necesitas de él. Cambios pequeños: sin plan, con un revisor directo.

**Si no ves los agentes `dev:*` o la herramienta `Workflow`**, los plugins no están instalados o activos: díselo al usuario antes de nada (`claude plugin install core@ai-bank --scope project`, ídem `dev` y `meta`, y reiniciar) en vez de trabajar sin ellos.

Los agentes de `ai-bank` leen su contexto en `.claude/context/<agente>.md`, y las reglas de este fichero mandan sobre su método. Memoria: skill `core:memoria`.
