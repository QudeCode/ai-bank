#!/usr/bin/env node
// Comprobaciones del banco que `claude plugin validate` no hace (reglas de docs/conventions.md).
// Uso: node scripts/comprobar.mjs [--base <ref git>]   (con --base, exige subir la versión de cada plugin cambiado)
// Sin dependencias. Sale con código 1 si algo falla.
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs'
import { join, basename } from 'node:path'
import { execFileSync } from 'node:child_process'

const RAIZ = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')
const errores = []
const fallo = (donde, que) => errores.push(`${donde}: ${que}`)
const leer = p => readFileSync(join(RAIZ, p), 'utf8')
const git = (...a) => execFileSync('git', ['-C', RAIZ, ...a], { encoding: 'utf8' })
const plugins = readdirSync(join(RAIZ, 'plugins')).filter(p => existsSync(join(RAIZ, 'plugins', p, '.claude-plugin', 'plugin.json')))
const listar = (dir, ext) => existsSync(join(RAIZ, dir)) ? readdirSync(join(RAIZ, dir)).filter(f => f.endsWith(ext)).map(f => `${dir}/${f}`) : []

function frontmatter(texto) {
  const m = texto.match(/^---\r?\n([\s\S]*?)\r?\n---/)
  if (!m) return null
  const campos = {}
  for (const linea of m[1].split(/\r?\n/)) {
    const c = linea.match(/^([A-Za-z_-]+):\s*(.*)$/)
    if (c) campos[c[1]] = c[2].trim()
  }
  return campos
}

// 1. Manifiestos: JSON válido y versión semver; sin versión en marketplace.json.
const mercado = JSON.parse(leer('.claude-plugin/marketplace.json'))
for (const p of mercado.plugins || []) if ('version' in p) fallo('marketplace.json', `${p.name} lleva version (va solo en plugin.json)`)
for (const p of plugins) {
  const m = JSON.parse(leer(`plugins/${p}/.claude-plugin/plugin.json`))
  if (!/^\d+\.\d+\.\d+$/.test(m.version || '')) fallo(`plugins/${p}/.claude-plugin/plugin.json`, 'version ausente o no semver')
  if (existsSync(join(RAIZ, 'plugins', p, 'hooks', 'hooks.json'))) JSON.parse(leer(`plugins/${p}/hooks/hooks.json`))
}

// 2. Agentes: name = fichero, modelo fijado (nunca inherit), maxTurns, description.
for (const p of plugins) {
  for (const f of listar(`plugins/${p}/agents`, '.md')) {
    const fm = frontmatter(leer(f))
    if (!fm) { fallo(f, 'sin frontmatter'); continue }
    if (fm.name !== basename(f, '.md')) fallo(f, `name «${fm.name}» distinto del fichero`)
    if (!fm.model || fm.model === 'inherit') fallo(f, 'model sin fijar o inherit')
    if (!fm.maxTurns) fallo(f, 'sin maxTurns')
    if (!fm.description) fallo(f, 'sin description')
  }
}

// 3. Skills: name = carpeta, <500 líneas, sección Gotchas.
for (const p of plugins) {
  const dir = `plugins/${p}/skills`
  if (!existsSync(join(RAIZ, dir))) continue
  for (const s of readdirSync(join(RAIZ, dir))) {
    const f = `${dir}/${s}/SKILL.md`
    if (!existsSync(join(RAIZ, f))) continue
    const texto = leer(f)
    const fm = frontmatter(texto)
    if (!fm || fm.name !== s) fallo(f, `name distinto de la carpeta «${s}»`)
    if (texto.split('\n').length >= 500) fallo(f, '500 líneas o más (el detalle va en references/)')
    if (!/^## Gotchas/m.test(texto)) fallo(f, 'sin sección «## Gotchas»')
  }
}

// 4. Workflows: meta literal, cada agent() con model o agentType, niveles copiados literal de core:orquestacion.
const normalizar = t => t.replace(/`/g, '').split('\n').map(l => l.trim()).filter(Boolean).join('\n')
const orq = leer('plugins/core/skills/orquestacion/SKILL.md')
const nivelesOrq = normalizar((orq.match(/(  - `completo`:[^\n]*\n  - `ligero`:[^\n]*\n  - `normal`:[^\n]*)/) || [])[1] || '')
if (!nivelesOrq) fallo('core:orquestacion', 'no se encuentra la definición de niveles («Coste»)')
for (const p of plugins) {
  for (const f of listar(`plugins/${p}/workflows`, '.js')) {
    const src = leer(f)
    if (!/^export const meta = \{/m.test(src)) fallo(f, 'sin `export const meta = {` literal')
    let i = 0
    while ((i = src.indexOf('agent(', i)) !== -1) {
      const previo = src[i - 1]
      if (previo && /[\w.]/.test(previo)) { i += 6; continue }
      let prof = 0, j = i + 5
      for (; j < src.length; j++) {
        if (src[j] === '(') prof++
        else if (src[j] === ')' && --prof === 0) break
      }
      const llamada = src.slice(i, j + 1)
      if (!/\b(model|agentType)\s*:/.test(llamada)) fallo(f, `agent() sin model ni agentType (línea ${src.slice(0, i).split('\n').length})`)
      i = j
    }
    const def = src.match(/const DEF_NIVELES = `([\s\S]*?)`/)
    if (def) {
      if (!src.includes('// Niveles: copia literal de core:orquestacion «Coste»')) fallo(f, 'DEF_NIVELES sin el comentario de copia literal')
      if (nivelesOrq && normalizar(def[1]) !== nivelesOrq) fallo(f, 'DEF_NIVELES no coincide con core:orquestacion «Coste»')
    }
  }
}

// 5. Git: sin enlaces simbólicos (Windows los guarda como texto) y scripts con LF.

for (const linea of git('ls-files', '-s').split('\n').filter(Boolean)) {
  if (linea.startsWith('120000')) fallo(linea.split('\t')[1], 'enlace simbólico (usa una copia real)')
}
for (const linea of git('ls-files', '--eol').split('\n').filter(Boolean)) {
  const [info, ruta] = linea.split('\t')
  if (/\.(sh|mjs|js)$/.test(ruta) && /i\/crlf/.test(info)) fallo(ruta, 'CRLF en el repo (los scripts necesitan LF)')
}


// 6. Evals: cada caso tiene prompt.md con max_turns y al menos un grader; fixture.sh si case.yaml lo nombra.
for (const p of plugins) {
  const dir = `plugins/${p}/evals`
  if (!existsSync(join(RAIZ, dir))) continue
  for (const c of readdirSync(join(RAIZ, dir))) {
    const base = `${dir}/${c}`
    if (c === 'results' || !statSync(join(RAIZ, base)).isDirectory()) continue
    if (!existsSync(join(RAIZ, base, 'prompt.md'))) { fallo(base, 'sin prompt.md'); continue }
    const fm = frontmatter(leer(`${base}/prompt.md`))
    if (!fm || !fm.max_turns) fallo(`${base}/prompt.md`, 'sin max_turns')
    if (!listar(`${base}/graders`, '.md').length) fallo(base, 'sin graders')
    if (existsSync(join(RAIZ, base, 'case.yaml')) && /fixture\.sh/.test(leer(`${base}/case.yaml`)) && !existsSync(join(RAIZ, base, 'fixture.sh'))) fallo(base, 'case.yaml nombra fixture.sh, que no existe')
  }
}

// 7. Con --base: cada plugin con cambios (salvo solo evals) sube su versión.
const iBase = process.argv.indexOf('--base')
if (iBase !== -1) {
  const base = process.argv[iBase + 1]
  const cambiados = git('diff', '--name-only', `${base}...HEAD`).split('\n').filter(Boolean)
  for (const p of plugins) {
    const propios = cambiados.filter(f => f.startsWith(`plugins/${p}/`) && !f.startsWith(`plugins/${p}/evals/`))
    if (!propios.length) continue
    let antes = null
    try { antes = JSON.parse(git('show', `${base}:plugins/${p}/.claude-plugin/plugin.json`)).version } catch { continue }
    const ahora = JSON.parse(leer(`plugins/${p}/.claude-plugin/plugin.json`)).version
    if (antes === ahora) fallo(`plugins/${p}`, `cambia (${propios.length} ficheros) pero la versión sigue en ${ahora}: sin subirla, los proyectos no reciben el cambio`)
  }
}

// 8. Preferencias: la plantilla y core:preferencias nombran las mismas líneas (una da el formato, la otra las preguntas).
const seccion = (leer('plugins/core/templates/project/CLAUDE.md').match(/^## Preferencias \(ai-bank\)\n([\s\S]*?)^## /m) || [])[1] || ''
const lineasPlantilla = [...seccion.matchAll(/^- \*\*(.+?)\*\*/gm)].map(m => m[1])
const lineasSkill = [...leer('plugins/core/skills/preferencias/SKILL.md').matchAll(/^\|[^|]*\| \*\*(.+?)\*\* \|/gm)].map(m => m[1])
if (!lineasPlantilla.length || lineasPlantilla.join('|') !== lineasSkill.join('|')) {
  fallo('core:preferencias', `las líneas no coinciden con la plantilla (plantilla: ${lineasPlantilla.join(', ') || 'ninguna'}; skill: ${lineasSkill.join(', ') || 'ninguna'})`)
}

if (!seccion.includes('<!-- SIN ELEGIR')) fallo('plantilla CLAUDE.md', 'la sección «Preferencias (ai-bank)» no lleva la marca SIN ELEGIR: el hook de inicio la daría por elegida')

if (errores.length) {
  console.error(`✘ ${errores.length} problema(s):\n` + errores.map(e => `  - ${e}`).join('\n'))
  process.exit(1)
}
console.log(`✔ Comprobaciones del banco: ${plugins.length} plugins sin problemas${iBase !== -1 ? ' (versiones incluidas)' : ''}`)
