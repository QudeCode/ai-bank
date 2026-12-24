export const meta = {
  name: 'revisar-cambios',
  description: 'Verifica y revisa los cambios de la rama en paralelo (verificador, revisor-codigo en correccion y, según el nivel, calidad, y revisor-ux si toca UI) y devuelve un informe único',
  whenToUse: 'Tras implementar y antes de pedir al usuario que acepte la tarea, o para pasar un solo revisor con el diff ya preparado (args.solo). args opcionales: { base, tarea: "<ruta del fichero de la tarea en backlog/tasks/>" (o plan, sin tablero), nivel: "ligero"|"normal"|"completo", ui, repo, diff, stat, solo: ["verificador"|"correccion"|"calidad"|"ux"] }. Sin diff, se genera contra la rama base (incluidos los ficheros nuevos sin seguir). Con nivel "completo", diff y ui ya dados, no se clasifica. El nivel se clasifica siempre; lo que cumple la definición de completo nunca se rebaja. Se lanza con la herramienta Workflow: { name: "dev:revisar-cambios", args }; la herramienta Skill solo devuelve esta instrucción.',
  phases: [
    { title: 'Preparar', detail: 'diff de la rama en un fichero temporal y nivel de revisión' },
    { title: 'Revisar', detail: 'verificador y revisores en paralelo, según el nivel' },
    { title: 'Consolidar', detail: 'informe único ordenado' },
  ],
}

const entrada = (args && typeof args === 'object') ? args : {}
const NIVELES = ['ligero', 'normal', 'completo']
const CLAVES = ['verificador', 'correccion', 'calidad', 'ux']
const solo = Array.isArray(entrada.solo) ? entrada.solo.filter(c => CLAVES.includes(c)) : []
if (Array.isArray(entrada.solo) && solo.length !== entrada.solo.length) log(`args.solo: se ignoran ${entrada.solo.filter(c => !CLAVES.includes(c)).join(', ')} (válidos: ${CLAVES.join(', ')})`)
// Niveles: copia literal de core:orquestacion «Coste»
const DEF_NIVELES = `- completo: toca autenticación, permisos, seguridad, migraciones o esquema de datos, el contrato entre capas, o crea un módulo;
- ligero: hasta ~150 líneas en una sola capa y nada de lo anterior;
- normal: el resto.`

const PREPARADO = {
  type: 'object',
  required: ['diff', 'stat', 'base', 'repo', 'toca_ui', 'vacio', 'bytes', 'lineas', 'motivos_completo', 'nivel'],
  properties: {
    diff: { type: 'string', description: 'Ruta absoluta del fichero con el diff' },
    stat: { type: 'string', description: 'Ruta absoluta del fichero con git diff --stat' },
    base: { type: 'string' },
    repo: { type: 'string', description: 'Ruta absoluta del repo git (puede ser una subcarpeta del directorio de trabajo)' },
    toca_ui: { type: 'boolean', description: 'Si el diff toca vistas, componentes, estilos o HTML' },
    vacio: { type: 'boolean', description: 'true solo si no hay cambios respecto a la base' },
    bytes: { type: 'number', description: 'Tamaño de diff.patch según wc -c; 0 si no se pudo escribir' },
    error: { type: 'string', description: 'Motivo si no se pudo preparar el diff' },
    en_trabajo: { type: 'boolean', description: 'true si el diff quedó dentro del directorio de trabajo (.revisar-cambios/)' },
    lineas: { type: 'number', description: 'Líneas añadidas + borradas' },
    motivos_completo: { type: 'array', items: { type: 'string' }, description: 'Cada fichero o cambio que cumple la definición de completo, con el motivo; vacío si ninguno' },
    nivel: { type: 'string', enum: NIVELES },
  },
}

phase('Preparar')
const clasificar = `Mide: lineas (añadidas + borradas), toca_ui (vistas, componentes, estilos, plantillas HTML) y motivos_completo. Clasifica el nivel con esta definición, mirando las rutas del stat y, si hace falta, las cabeceras de los hunks:
${DEF_NIVELES}
No leas el código más allá de lo necesario para clasificar.`
// Los apuntes de las tareas (plan, notas, evidencia) no son código: inflarían el nivel y saldrían como «fuera del plan».
const sinTareas = entrada.tarea ? ' Los ficheros de las tareas no se revisan: añade al final -- . ":(exclude,glob)**/backlog/tasks/**" en git diff <base>...HEAD, git diff, git diff --cached, sus --stat y git ls-files. No lo añadas en git diff --no-index, que no lo admite y dejaría el fichero nuevo sin revisar.' : ''
if (sinTareas && !entrada.diff) log('Fuera del diff: los ficheros de backlog/tasks/')
let prep = null
if (entrada.diff && entrada.nivel === 'completo' && entrada.ui !== undefined) {
  // Nada que clasificar: completo no se puede subir y la sesión ya dio diff y ui.
  prep = { diff: entrada.diff, stat: entrada.stat || '', base: entrada.base || '', repo: entrada.repo || '', toca_ui: Boolean(entrada.ui), vacio: false, bytes: 1, lineas: 0, motivos_completo: [], nivel: 'completo' }
  log('Diff y nivel completo dados: sin agente de clasificación')
} else if (entrada.diff) {
  prep = await agent(
    `Clasifica un diff ya preparado sin modificar nada. Diff: ${entrada.diff}.${entrada.stat ? ` Stat: ${entrada.stat}.` : ''}
Devuelve diff y stat tal cual, base "${entrada.base || ''}", repo "${entrada.repo || ''}", vacio=false y bytes (wc -c del diff).
${clasificar}`,
    { label: 'clasificar-diff', phase: 'Preparar', schema: PREPARADO, model: 'haiku', effort: 'low' },
  )
  if (!prep) throw new Error('No se pudo clasificar el diff')
} else {
  prep = await agent(
    `Prepara la revisión de los cambios de la rama actual sin modificar el repo.
1. Repo: ${entrada.repo ? `"${entrada.repo}"` : 'el directorio actual o, si no es un repo git, la subcarpeta que lo sea (busca .git a un nivel)'}. Ejecuta git siempre con git -C <repo>.
2. Rama base: ${entrada.base ? `"${entrada.base}"` : 'la que indique .claude/context/verificador.md o .claude/context/revisor-codigo.md; si no, la rama por defecto del remoto (git symbolic-ref refs/remotes/origin/HEAD) o main/master'}.
3. Elige dónde escribir, en este orden: el scratchpad de la sesión si tus instrucciones nombran uno; si no, un directorio de mktemp -d; si no puedes escribir fuera, <directorio de trabajo>/.revisar-cambios/ (nunca dentro de .git ni de .claude) y en_trabajo=true. Usa comandos simples, uno por llamada, sin variables ni &&. Escribe, sobrescribiendo lo que haya:
   - diff.patch: git diff <base>...HEAD seguido de git diff (cambios sin commit), git diff --cached y, por cada fichero nuevo sin seguir (git ls-files --others --exclude-standard), git diff --no-index /dev/null <fichero> (sale con código 1: es normal). Los ficheros nuevos suelen ser el núcleo del cambio: no los omitas.
   - diff.stat: git diff --stat <base>...HEAD, git diff --stat y la lista de ficheros nuevos sin seguir.
   Escribe con git diff --output=<ruta> (no hace falta redirección).${sinTareas}
   Comprueba con wc -c el tamaño de diff.patch y devuélvelo en bytes. Si no pudiste escribirlo, bytes=0 y el motivo en error. vacio=true solo si git no muestra ningún cambio.
4. ${clasificar}`,
    { label: 'preparar-diff', phase: 'Preparar', schema: PREPARADO, model: 'haiku', effort: 'low' },
  )
  if (!prep) throw new Error('No se pudo preparar el diff')
}
if (prep.vacio) return 'No hay cambios que revisar respecto a la rama base.'
if (!prep.diff || !(prep.bytes > 0)) throw new Error(`No se pudo preparar el diff${prep.error ? `: ${prep.error}` : ''}. Genera diff.patch y diff.stat y pásalos en args { diff, stat }.`)
if (entrada.ui !== undefined) prep.toca_ui = Boolean(entrada.ui)
const motivos = prep.motivos_completo || []
let nivel = NIVELES.includes(entrada.nivel) ? entrada.nivel : (NIVELES.includes(prep.nivel) ? prep.nivel : 'normal')
if (motivos.length && nivel !== 'completo') {
  log(`Nivel ${nivel} subido a completo: ${motivos.join('; ')}`)
  nivel = 'completo'
}
log(`Nivel ${nivel}: ${prep.lineas || '?'} líneas${motivos.length ? `; ${motivos.join('; ')}` : ''}`)

const planTxt = entrada.tarea
  ? ` Tarea de referencia: ${entrada.tarea} (el plan es su sección Implementation Plan; la definición de hecho, sus Acceptance Criteria).`
  : entrada.plan ? ` Plan de referencia: ${entrada.plan}.` : ''
const criteriosTxt = entrada.tarea ? ` Tarea: ${entrada.tarea}. Da evidencia de cada uno de sus criterios de aceptación.` : ''
const repoTxt = prep.repo ? ` Repo: ${prep.repo}.` : ''
const ficheros = `Diff: ${prep.diff}.${prep.stat ? ` Stat: ${prep.stat}.` : ''}${repoTxt}${planTxt} Parte del diff y del plan; abre otros ficheros solo para confirmar o refutar un hallazgo.`
const alto = nivel === 'completo' ? { effort: 'high' } : {}

const TAREAS = {
  verificador: { clave: 'verificador', tipo: 'dev:verificador', prompt: `Verifica la rama actual (base: ${prep.base || 'la del contexto'}).${repoTxt} Alcance: lo que cambia en ${prep.stat || prep.diff}.${criteriosTxt}`, opts: {} },
  correccion: { clave: 'correccion', tipo: 'dev:revisor-codigo', prompt: `Modo: correccion. ${ficheros}`, opts: { model: 'opus', ...alto } },
  calidad: { clave: 'calidad', tipo: 'dev:revisor-codigo', prompt: `Modo: calidad. ${ficheros}`, opts: { model: 'sonnet' } },
  ux: { clave: 'ux', tipo: 'dev:revisor-ux', prompt: `Revisa la UX y la accesibilidad de los cambios de interfaz. ${ficheros}`, opts: { model: 'sonnet' } },
}
let tareas
if (solo.length) {
  tareas = solo.map(c => TAREAS[c])
  log(`Solo: ${solo.join(', ')} (lo pidió la sesión; el resto no corre)`)
} else {
  tareas = [TAREAS.verificador, TAREAS.correccion]
  if (nivel !== 'ligero') tareas.push(TAREAS.calidad)
  else log('Nivel ligero: se omite revisor-codigo en modo calidad')
  if (prep.toca_ui) tareas.push(TAREAS.ux)
  else log('El diff no toca UI: se omite dev:revisor-ux')
}

phase('Revisar')
const informes = await parallel(tareas.map(t => () =>
  agent(t.prompt, { agentType: t.tipo, label: t.clave, phase: 'Revisar', ...t.opts }).then(r => r && { de: t.clave, informe: r }),
))

const recibidos = informes.filter(Boolean)
const faltan = tareas.map(t => t.clave).filter(c => !recibidos.some(r => r.de === c))
if (faltan.length) log(`Sin resultado de: ${faltan.join(', ')}`)

phase('Consolidar')
const avisoTrabajo = prep.en_trabajo ? `El diff quedó en ${prep.diff.replace(/\/[^/]*$/, '')}, dentro del directorio de trabajo: bórralo y no lo incluyas en el commit.` : ''
if (recibidos.length <= 2) {
  // Con uno o dos informes no hay nada que deduplicar: se unen en código, sin otro agente.
  log('Dos informes o menos: se unen sin agente de consolidación')
  return [
    `Nivel ${nivel} · revisores: ${tareas.map(t => t.clave).join(', ')}`,
    ...recibidos.map(r => `### ${r.de}\n${r.informe}`),
    faltan.length ? `Aviso: no hubo resultado de ${faltan.join(', ')}.` : '',
    avisoTrabajo,
  ].filter(Boolean).join('\n\n')
}
return await agent(
  `Une estos informes en uno solo, en español, sin añadir hallazgos propios y omitiendo los puntos que no piden ningún cambio.
0. Primera línea: «Nivel ${nivel}» y qué revisores corrieron (${tareas.map(t => t.clave).join(', ')}).
1. El estado del verificador tal cual (una línea por comprobación y su veredicto). Separa los fallos nuevos de los preexistentes.${entrada.tarea ? ' Incluye íntegra su lista de criterios de aceptación, con el número, el estado y la evidencia de cada uno.' : ''}
2. Después los hallazgos de los revisores, deduplicados (si dos ven lo mismo, uno solo con la gravedad más alta y quién lo vio), en orden Bloquea → Conviene → Sugerencia. Cada uno con archivo:línea, el problema y el arreglo; los de calidad, marcados ahora o diferir.
3. Las «Propuestas para el contexto» de todos los agentes, juntas al final, sin perder ninguna ni su marca (generalizable).
4. Veredicto final en una línea: «Sin bloqueos» o «Pendiente: N que bloquean / verificación en rojo».${entrada.tarea ? ' Un criterio que no se cumple cuenta como bloqueo; los «sin comprobar» se nombran junto al veredicto.' : ''}
${faltan.length ? `Avisa de que no hubo resultado de: ${faltan.join(', ')}.` : ''}
${avisoTrabajo ? `5. Avisa al final: ${avisoTrabajo}` : ''}

Informes:
${recibidos.map(r => `### ${r.de}\n${r.informe}`).join('\n\n')}`,
  { label: 'consolidar', phase: 'Consolidar', model: 'sonnet', effort: 'low' },
)
