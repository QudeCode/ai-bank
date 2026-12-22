// SessionStart: dice al usuario que ai-bank está activo y con qué modo de trabajo, y da al
// coordinador las reglas para guiarle. Solo informa: no bloquea ni modifica nada (decisión A3).
// Cualquier error → salida vacía y código 0: un hook de inicio nunca debe estorbar.
import { readFileSync, existsSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

const FLUJO = '1 plan → 2 revisión del plan → 3 tu aprobación → 4 implementar → 5 verificar y revisar → 6 tu aprobación del commit → 7 cierre (traspaso/retro)'

function leerJson(ruta) {
  try { return JSON.parse(readFileSync(ruta, 'utf8')) } catch { return null }
}

function listarMd(carpeta, excluir = []) {
  try {
    return existsSync(carpeta) ? readdirSync(carpeta).filter(f => f.endsWith('.md') && !excluir.includes(f)) : []
  } catch { return [] }
}

function sinRellenar(ruta) {
  try {
    return !readFileSync(ruta, 'utf8').replace(/<!--[^]*?-->/g, '').replace(/^#.*$/gm, '').trim()
  } catch { return false }
}

function principal() {
  const dir = process.env.CLAUDE_PROJECT_DIR || process.cwd()
  let entrada = {}
  try { entrada = JSON.parse(readFileSync(0, 'utf8') || '{}') } catch {}
  const origen = entrada.source || 'startup'

  const ajustes = {
    ...(leerJson(join(dir, '.claude', 'settings.json')) || {}),
    ...(leerJson(join(dir, '.claude', 'settings.local.json')) || {}),
  }
  const activos = Object.entries(ajustes.enabledPlugins || {})
    .filter(([k, v]) => v && k.endsWith('@ai-bank')).map(([k]) => k.replace('@ai-bank', ''))
  const plugins = activos.length ? activos : ['core']

  const avisos = []
  const ctxDir = join(dir, '.claude', 'context')
  const contextos = listarMd(ctxDir)
  if (!contextos.length || contextos.every(f => sinRellenar(join(ctxDir, f)))) {
    avisos.push('el contexto del proyecto está sin rellenar: ejecuta /core:init-context')
  }
  if (ajustes.enableWorkflows !== true) avisos.push('faltan los workflows ("enableWorkflows": true en .claude/settings.json): las revisiones irán a mano')
  if (!plugins.includes('dev')) avisos.push('dev@ai-bank no está activo: no hay revisores de plan ni de código')

  const notas = listarMd(join(dir, 'docs', 'notas'), ['README.md']).map(n => n.replace(/\.md$/, ''))

  // Mensaje visible: completo al empezar; una línea al reanudar; nada tras compactar.
  const lineas = []
  if (origen === 'startup' || origen === 'clear') {
    lineas.push(`ai-bank activo (${plugins.join(', ')}). Modo de trabajo: ${FLUJO}.`)
    lineas.push('Dime qué quieres hacer en lenguaje normal: yo te iré diciendo en qué paso estamos y qué necesito de ti.')
  } else if (origen === 'resume') {
    lineas.push(`ai-bank activo (${plugins.join(', ')}).`)
  }
  if (origen !== 'compact') {
    if (notas.length) lineas.push(`Trabajo a medias: ${notas.join(', ')} (di «sigamos con …» o /core:retomar).`)
    if (avisos.length) lineas.push('Aviso: ' + avisos.join('; ') + '.')
  }

  const contexto = `## Modo de trabajo ai-bank (lo inyecta core al iniciar sesión)
Eres el **coordinador**: el usuario solo habla contigo y no tiene por qué conocer los agentes, skills ni workflows del banco. Tu trabajo es aprovecharlos y **guiarle**:
- Ante cualquier petición de cambio que no sea trivial, carga la skill \`core:orquestacion\` antes de actuar y sigue su flujo.
- Si es la primera petición de la sesión o el usuario pregunta cómo se trabaja, explica en 3-5 líneas el flujo (${FLUJO}) y quién hace cada paso (tabla corta de agentes).
- En cada respuesta: di en qué paso del flujo estás, qué ha pasado (qué agentes o workflows corrieron y qué encontraron) y cuál es el siguiente paso, con lo que necesitas del usuario al final, en una sola pregunta.
- Numera siempre los pasos igual: «Paso N de 7» según ese flujo.
- Tras revisar un plan: la tabla «objeción → quién la vio → cómo se resolvió (o por qué se rechazó)» va **en tu mensaje final** al usuario, no solo en el plan.
- «Sigue», «vale», «adelante» autorizan solo el siguiente paso que propusiste en tu último mensaje (si preguntaste por el commit, el commit). No empieces trabajo nuevo ni fuera de la petición sin preguntar.
- Tras implementar: qué cambió, cómo se verificó y qué dijeron los revisores, antes de pedir el commit.
- Antes de crear o modificar interfaz (HTML, CSS, componentes o JS de cliente), también en cambios pequeños, carga la skill \`modern-web-guidance\` y consulta la guía que aplique. Mandan las reglas del proyecto y sus componentes existentes: no crees otro control ni añadas librerías porque lo diga una guía. Si la skill no está disponible, sigue y dilo. No aplica a cambios de texto.
- Nunca commit sin aprobación explícita del usuario.${avisos.length ? `\nAvisos de configuración que debes contar al usuario en tu primera respuesta: ${avisos.join('; ')}.` : ''}${notas.length ? `\nNotas de trabajo a medias en docs/notas/: ${notas.join(', ')}. Si el usuario quiere seguir con algo, léela antes de nada.` : ''}`

  const salida = { hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: contexto } }
  if (lineas.length) salida.systemMessage = lineas.join('\n')
  return JSON.stringify(salida)
}

try {
  process.stdout.write(principal())
} catch {
  // Silencio: sin mensaje ni contexto, pero la sesión arranca igual.
}
process.exitCode = 0
