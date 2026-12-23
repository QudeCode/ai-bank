#!/usr/bin/env node
// Pasa la documentación de un proyecto en modo docs/ al tablero de Backlog.md 2.x (core:memoria, los dos modos).
// Uso: node scripts/migrar-a-backlog.mjs <proyecto> [--opciones <fichero.json>] [--aplicar]
// Sin --aplicar solo informa. Valida todo antes de escribir: con algún «Problema» no aplica nada.
// Trabaja sobre un repo git sin cambios pendientes: volver atrás es descartar la rama.
//
// Opciones (rutas relativas a la carpeta de documentación):
//   docs        carpeta de documentación; por defecto «docs»
//   conservar   ficheros o carpetas que se quedan donde están (p. ej. recursos exportados con sus README)
//   eliminar    ficheros que sobran (índices que el tablero genera solo, o contenido ya llevado a una tarea)
//   documentos  { "<ruta>": { "destino": "carpeta/fichero.md", "titulo": "…", "etiquetas": ["…"] } }
//   estados     { "decisiones/0003-x.md": { "estado": "accepted|proposed|rejected|superseded", "por": 7 } }
//   sustituir   { "<ruta que se elimina>": "<ruta del repo a la que apuntan ahora sus enlaces>" }
import { existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, rmdirSync, rmSync, writeFileSync } from 'node:fs'
import { basename, dirname, join, posix, resolve } from 'node:path'
import { execFileSync } from 'node:child_process'
import { parseArgs } from 'node:util'

function salir(m) { console.error(m); process.exit(1) }
let cli
try { cli = parseArgs({ allowPositionals: true, options: { opciones: { type: 'string' }, aplicar: { type: 'boolean' } } }) } catch (e) { salir(e.message) }
if (cli.positionals.length !== 1) salir('Indica la ruta del proyecto, y solo una.')
const aplicar = Boolean(cli.values.aplicar)
const opc = cli.values.opciones ? JSON.parse(readFileSync(cli.values.opciones, 'utf8')) : {}
const raiz = resolve(cli.positionals[0])
const problemas = [] // impiden aplicar
const avisos = []

const CLAVES = ['docs', 'conservar', 'eliminar', 'documentos', 'estados', 'sustituir']
for (const k of Object.keys(opc)) if (!CLAVES.includes(k)) problemas.push(`Opción desconocida: «${k}»`)
const DOCS = (opc.docs || 'docs').replace(/\/$/, '')
if (posix.normalize(DOCS) !== DOCS || /^(\.|\/|[a-z]:|backlog(\/|$))/i.test(DOCS)) salir(`Carpeta de documentación no válida: ${DOCS}`)
if (!existsSync(join(raiz, 'backlog', 'config.yml'))) salir('No hay backlog/config.yml: crea antes el tablero (core:init-context).')
if (!existsSync(join(raiz, DOCS))) salir(`No existe ${DOCS}/.`)
const git = (...a) => execFileSync('git', ['-C', raiz, '-c', 'core.quotepath=false', ...a], { encoding: 'utf8', maxBuffer: 1 << 28 })
if (git('rev-parse', '--show-prefix').trim()) salir('La ruta tiene que ser la raíz del repositorio.')
if (aplicar && git('status', '--porcelain').trim()) salir('Hay cambios sin confirmar: confirma o guarda antes de migrar.')

const lista = (...a) => git('ls-files', '-z', ...a).split('\0').filter(Boolean)
const seguidos = lista().filter(f => existsSync(join(raiz, f)))
const enDocs = seguidos.filter(f => f.startsWith(DOCS + '/'))
const esEnlace = f => lstatSync(join(raiz, f)).isSymbolicLink() // no se escribe a través de un enlace simbólico
const corta = f => f.slice(DOCS.length + 1)
if (!enDocs.length) problemas.push(`Git no sigue ningún fichero de ${DOCS}/ (¿está en .gitignore?): no hay nada que migrar con seguridad`)
const fuera = lista('-o', '--', DOCS)
if (enDocs.length && fuera.length) avisos.push(`${fuera.length} ficheros de ${DOCS}/ no están en git y se quedan donde están: ${fuera.slice(0, 5).join(', ')}`)

const conservado = f => (opc.conservar || []).some(p => { const q = p.replace(/\/$/, ''); return corta(f) === q || corta(f).startsWith(q + '/') })
const eliminados = new Set()
for (const f of opc.eliminar || []) enDocs.includes(`${DOCS}/${f}`) ? eliminados.add(`${DOCS}/${f}`) : problemas.push(`«eliminar»: ${f} no es un fichero de ${DOCS}/ seguido por git`)
for (const k of ['documentos', 'estados']) for (const f of Object.keys(opc[k] || {})) if (!enDocs.includes(`${DOCS}/${f}`)) problemas.push(`«${k}»: ${f} no existe en ${DOCS}/`)
for (const p of opc.conservar || []) if (!enDocs.some(f => (corta(f) + '/').startsWith(p.replace(/\/$/, '') + '/'))) problemas.push(`«conservar»: ${p} no existe en ${DOCS}/`)

// Texto UTF-8 con saltos LF; null si no es UTF-8 válido.
const leer = f => { try { return new TextDecoder('utf-8', { fatal: true }).decode(readFileSync(join(raiz, f))).replace(/\r\n/g, '\n') } catch { return null } }
const md = enDocs.filter(f => f.endsWith('.md') && !conservado(f) && !eliminados.has(f))
const textos = new Map(md.map(f => [f, leer(f)]))
for (const f of md) if (esEnlace(f)) problemas.push(`${f}: es un enlace simbólico`)
for (const [f, t] of textos) if (t === null) { problemas.push(`${f}: no es UTF-8`); textos.set(f, '') }

// Parte por cabeceras de un nivel, sin contar las que están dentro de bloques de código.
function partir(texto, nivel) {
  const partes = [{ cab: null, lineas: [] }]
  let valla = null
  for (const l of texto.split('\n')) {
    const v = l.match(/^\s*(```+|~~~+)/)
    if (v && !valla) valla = v[1]
    else if (v && v[1][0] === valla[0] && v[1].length >= valla.length && /^\s*[`~]+\s*$/.test(l)) valla = null
    const c = !valla && l.match(/^(#{1,6}) (.+)$/)
    if (c && c[1].length === nivel) partes.push({ cab: c[2].trim(), lineas: [] })
    else if (c && c[1].length < nivel && partes.length > 1) partes.push({ cab: null, lineas: [l] })
    else partes.at(-1).lineas.push(l)
  }
  return partes.map(p => ({ cab: p.cab, cuerpo: p.lineas.join('\n').trim() }))
}
// El título solo es el H1 si es la primera línea con contenido (en otro sitio puede ser un comentario de código).
function conTitulo(t) {
  const m = t.match(/^\s*# (.+)\n?/)
  return m ? { titulo: m[1].trim(), cuerpo: t.slice(m[0].length) } : { titulo: null, cuerpo: t }
}
const nombre = t => t.replace(/[<>:"/\\|?*]/g, '-').replace(/['(),!@#$%^&+=[\]{};·…«»`]/g, '').replace(/\s+/g, '-').replace(/-+/g, '-').slice(0, 90).replace(/^[-.]+|[-.]+$/g, '') || 'sin-titulo'
const yaml = s => `'${String(s).replace(/'/g, "''")}'`
const creado = f => git('log', '--follow', '--diff-filter=A', '--format=%aI', '--', f).trim().split('\n').pop() || new Date().toISOString()
const iso = d => new Date(d).toISOString().replace(/\.\d+Z$/, 'Z')
function ids(dir, prefijo) {
  const r = []
  const mirar = d => existsSync(d) && readdirSync(d, { withFileTypes: true }).forEach(e => {
    if (e.isDirectory()) mirar(join(d, e.name))
    else if (e.isFile() && e.name.endsWith('.md')) r.push(Number((readFileSync(join(d, e.name), 'utf8').match(new RegExp(`^id: ['"]?${prefijo}-(\\d+)`, 'mi')) || [])[1] || 0))
  })
  mirar(join(raiz, 'backlog', dir)); mirar(join(raiz, 'backlog', 'archive', dir))
  return r.filter(Boolean)
}

// 1. Qué pasa con cada fichero, y el mapa de rutas para los enlaces.
const mapa = new Map(Object.entries(opc.sustituir || {}).map(([a, b]) => [`${DOCS}/${a}`, b]))
const salidas = []
const usados = new Set()
const unico = r => { let n = r; for (let i = 2; usados.has(n.toLowerCase()) || existsSync(join(raiz, n)); i++) n = r.replace(/\.md$/, `-${i}.md`); usados.add(n.toLowerCase()); return n }

const decisiones = md.filter(f => /^decisiones\/\d{4}-[^/]+\.md$/.test(corta(f)) && !opc.documentos?.[corta(f)])
const numero = f => Number(basename(f).slice(0, 4))
const numeros = decisiones.map(numero)
for (const n of new Set([...numeros.filter((n, i) => numeros.indexOf(n) !== i), ...ids('decisions', 'decision').filter(n => numeros.includes(n))])) problemas.push(`Dos decisiones tendrían el número ${n}`)
const ESTADOS = ['accepted', 'proposed', 'rejected', 'superseded']
const ESTADO = /^(?:[-*]\s+)?(?:\*\*)?Estado(?:\*\*)?:(?:\*\*)?\s+(.+)$/im
const FECHA = /^(?:[-*]\s+)?(?:\*\*)?Fecha(?:\*\*)?:(?:\*\*)?\s*(\d{4}-\d{2}-\d{2})(?:\s*·\s*(?:\*\*)?Tipo(?:\*\*)?:(?:\*\*)?\s*(\S+))?\s*$/im
// Solo es claro el estado a secas, con una fecha o con un paréntesis que diga quién o cuándo. Lo demás lo decide quien migra.
const FECHA_ISO = '\\d{4}-\\d{2}-\\d{2}'
const cola = extra => '(?:\\s*\\((?:(?:pedida )?por el usuario(?:,? ' + FECHA_ISO + ')?|' + FECHA_ISO + extra + ')\\))?(?:\\s*[·,]?\\s*(?:el )?' + FECHA_ISO + ')?\\s*\\.?$'
const SIMPLE = new RegExp('^(aceptada|propuesta|rechazada|obsoleta)' + cola(''), 'i')
const SUSTITUIDA = new RegExp('^sustituida por (?:la )?(?:\\[(\\d{4})\\b[^\\]]*\\]\\([^)]*\\)|(\\d{4}))' + cola('|no llegó a aceptarse'), 'i')
const EQUIVALE = { aceptada: 'accepted', propuesta: 'proposed', rechazada: 'rejected', obsoleta: 'superseded' }
const cabecera = new Map() // líneas de cada decisión que pasan a los metadatos
const fechaValida = d => { const x = new Date(d); return !Number.isNaN(+x) && x.toISOString().startsWith(d) }
const CABECERAS = [[/^contexto$/i, 'CONTEXT'], [/^decisi[oó]n( \(propuesta\))?$/i, 'DECISION'], [/^consecuencias$/i, 'CONSEQUENCES'], [/^alternativas( (descartadas|consideradas))?$/i, 'ALTERNATIVES']]
for (const f of decisiones) {
  const { titulo: h, cuerpo } = conTitulo(textos.get(f))
  const titulo = (h || basename(f, '.md')).replace(/^\d{4}\s*[·:.-]\s*/, '')
  const [intro, ...partes] = partir(cuerpo, 2)
  const mEstado = intro.cuerpo.match(ESTADO)
  const mFecha = intro.cuerpo.match(FECHA)
  const linea = mEstado?.[1].trim() || ''
  const usadas = [mEstado?.[0].trimEnd(), mFecha?.[0].trimEnd()].filter(Boolean)
  cabecera.set(f, usadas)
  let estado, por
  const fijo = opc.estados?.[corta(f)]
  if (fijo) {
    ({ estado, por } = fijo)
    if (!ESTADOS.includes(estado)) problemas.push(`${f}: estado «${estado}» no válido en las opciones`)
  } else if (SUSTITUIDA.test(linea)) {
    const m = linea.match(SUSTITUIDA)
    estado = 'superseded'; por = Number(m[1] || m[2])
  } else if (SIMPLE.test(linea)) estado = EQUIVALE[linea.match(SIMPLE)[1].toLowerCase()]
  else problemas.push(`${f}: estado «${linea || 'sin indicar'}» sin equivalente claro; dilo en «estados»`)
  if (por && !numeros.includes(por) && !ids('decisions', 'decision').includes(por)) problemas.push(`${f}: la sustituye la ${por}, que no existe`)
  const fecha = mFecha?.[1] || (intro.cuerpo.match(/Fecha(?:\*\*)?:(?:\*\*)?\s*(\d{4}-\d{2}-\d{2})/) || [])[1] || creado(f).slice(0, 10)
  if (!fechaValida(fecha)) problemas.push(`${f}: la fecha ${fecha} no existe`)
  const sec = { CONTEXT: [`Antes ${basename(f).slice(0, 4)}. Estado original: ${linea}${mFecha?.[2] ? ` · Tipo: ${mFecha[2]}` : ''}`], DECISION: [], CONSEQUENCES: [], ALTERNATIVES: [] }
  // De la introducción solo se quitan las líneas exactas de estado y de fecha que ya están en los metadatos.
  const porQuitar = [...usadas]
  sec.CONTEXT.push(intro.cuerpo.split('\n').filter(l => { const i = porQuitar.indexOf(l.trimEnd()); if (i < 0) return true; porQuitar.splice(i, 1); return false }).join('\n').trim())
  for (const p of partes) {
    const clave = p.cab && (CABECERAS.find(([re]) => re.test(p.cab)) || [])[1]
    if (clave) sec[clave].push(p.cuerpo)
    else sec.DECISION.push(p.cab ? `### ${p.cab}\n\n${p.cuerpo}` : p.cuerpo) // apartado propio: se conserva dentro de la decisión
  }
  const bloque = (tit, k) => `## ${tit}\n\n<!-- SECTION:${k}:BEGIN -->\n${sec[k].filter(Boolean).join('\n\n')}\n<!-- SECTION:${k}:END -->\n`
  const texto = `---\nid: decision-${numero(f)}\ntitle: ${yaml(titulo)}\ndate: '${fecha}T00:00:00Z'\nstatus: ${estado}\n${por ? `superseded_by: decision-${por}\n` : ''}---\n`
    + [bloque('Context', 'CONTEXT'), bloque('Decision', 'DECISION'), bloque('Consequences', 'CONSEQUENCES'), bloque('Alternatives', 'ALTERNATIVES')].join('\n')
  const destino = unico(`backlog/decisions/${nombre(titulo)}.md`)
  mapa.set(f, destino)
  salidas.push({ tipo: 'decisión', origen: f, destino, texto })
}

let nDoc = Math.max(0, ...ids('docs', 'doc')) + 1
const documento = (origen, destino, titulo, fecha, etiquetas, cuerpo, tipo = 'documento') => {
  const e = etiquetas.length ? `labels:\n${etiquetas.map(x => `  - ${yaml(x)}\n`).join('')}` : ''
  salidas.push({ tipo, origen, destino, texto: `---\nid: doc-${nDoc++}\ntitle: ${yaml(titulo)}\ncreated_date: '${iso(fecha)}'\n${e}---\n${cuerpo.trim()}\n` })
}
for (const f of md.filter(x => !decisiones.includes(x))) {
  const c = corta(f)
  const { titulo: h, cuerpo } = conTitulo(textos.get(f))
  if (c === 'hallazgos.md' && !opc.documentos?.[c]) {
    // Un documento por entrada «### AAAA-MM-DD · título»; lo demás, a un documento aparte. Nada se queda por el camino.
    const resto = []
    for (const p of partir(cuerpo, 3)) {
      const m = p.cab && p.cab.replace(/~~/g, '').match(/^(\d{4}-\d{2}-\d{2})\s*·\s*(.+)$/)
      if (m && !fechaValida(m[1])) problemas.push(`${f}: la fecha ${m[1]} no existe`)
      else if (m) documento(f, unico(`backlog/docs/hallazgos/${nombre(m[2])}.md`), m[2], m[1], ['hallazgo', ...(/^~~/.test(p.cab) ? ['superado'] : [])], p.cuerpo, 'hallazgo')
      else if (p.cab || p.cuerpo.replace(/<!--[^]*?-->/g, '').trim()) resto.push(p.cab ? `### ${p.cab}\n\n${p.cuerpo}` : p.cuerpo)
      else if (p.cuerpo) avisos.push(`${f}: no se migra el comentario inicial «${p.cuerpo.slice(0, 100)}»`)
    }
    if (resto.length) {
      documento(f, unico('backlog/docs/hallazgos/resto.md'), 'Hallazgos: resto por clasificar', creado(f), ['hallazgo'], resto.join('\n\n'))
      avisos.push(`${f}: lo que no es una entrada con fecha va a hallazgos/resto.md, para repartirlo a mano`)
    }
    mapa.set(f, 'backlog/docs/hallazgos')
    continue
  }
  const o = opc.documentos?.[c] || {}
  const rel = o.destino || (c === 'GLOSSARY.md' ? 'glosario.md' : c)
  if (posix.normalize(rel) !== rel || /^(\.\.|\/|[a-z]:)|\\/i.test(rel) || !rel.endsWith('.md')) { problemas.push(`${f}: destino no válido «${rel}» (ruta .md dentro de backlog/docs/)`); continue }
  const destino = unico(`backlog/docs/${rel}`)
  mapa.set(f, destino)
  documento(f, destino, o.titulo || h || basename(f, '.md'), creado(f), o.etiquetas || (c === 'GLOSSARY.md' ? ['glosario'] : c.includes('/') ? [c.split('/')[0]] : []), cuerpo)
}

// Red de seguridad: cada línea con texto del original tiene que estar en alguna salida suya.
const plano = l => l.replace(/^#+\s+|~~/g, '').trim()
for (const f of md) {
  const mio = new Set(salidas.filter(s => s.origen === f).flatMap(s => s.texto.split('\n').map(plano)))
  const sin = textos.get(f).replace(/<!--[^]*?-->/g, '').split('\n').map(plano).filter(l => l && !mio.has(l))
  const { titulo } = conTitulo(textos.get(f))
  const metadatos = l => l === titulo || (decisiones.includes(f) && (cabecera.get(f).some(c => plano(c) === l) || CABECERAS.some(([re]) => re.test(l))))
    || (corta(f) === 'hallazgos.md' && /^\d{4}-\d{2}-\d{2}\s*·/.test(l))
  for (const l of sin.filter(l => !metadatos(l))) problemas.push(`${f}: se perdería «${l.slice(0, 100)}»`)
}

// 2. Enlaces y rutas citadas, contra cómo quedará el repo.
const borrados = new Set([...salidas.map(s => s.origen), ...eliminados])
const finales = new Set([...seguidos.filter(f => !borrados.has(f)), ...salidas.map(s => s.destino)])
const carpetas = new Set(['.'])
for (const f of [...finales, ...fuera]) for (let d = posix.dirname(f); d !== '.'; d = posix.dirname(d)) carpetas.add(d)
const existe = r => finales.has(r) || carpetas.has(r) || (!borrados.has(r) && !(r === DOCS || r.startsWith(DOCS + '/')) && existsSync(join(raiz, r)))
for (const [a, b] of Object.entries(opc.sustituir || {})) {
  if (!eliminados.has(`${DOCS}/${a}`)) problemas.push(`«sustituir»: ${a} no está en «eliminar»`)
  if (!existe(b)) problemas.push(`«sustituir»: ${b} no existirá tras migrar`)
}
// Una carpeta que desaparece apunta a donde fueron sus ficheros, si fueron todos al mismo sitio.
if (decisiones.length) mapa.set(`${DOCS}/decisiones`, 'backlog/decisions')
for (const d of new Set(md.flatMap(f => { const r = []; for (let x = posix.dirname(f); x !== DOCS && x !== '.'; x = posix.dirname(x)) r.push(x); return r }))) {
  if (mapa.has(d) || carpetas.has(d)) continue
  const a = new Set(md.filter(f => posix.dirname(f) === d && mapa.has(f)).map(f => posix.dirname(mapa.get(f))))
  if (a.size === 1) mapa.set(d, [...a][0])
}
for (const f of eliminados) if (!mapa.has(f) && basename(f) === 'README.md' && mapa.has(posix.dirname(f))) mapa.set(f, mapa.get(posix.dirname(f)))
const relativa = (desde, a) => posix.relative(posix.dirname(desde), a) || '.'
const rotos = new Set()
function enlace(url, antes, ahora, crudo) {
  if (/^([a-z][a-z0-9+.-]*:|\/|#)/i.test(url) || !url) return url
  const [, ruta, cola] = url.match(/^([^#?]*)(.*)$/)
  if (!ruta) return url
  let real, viejo
  try { real = decodeURI(ruta); viejo = posix.normalize(posix.join(posix.dirname(antes), real)).replace(/\/$/, '') } catch { return url }
  const nuevo = mapa.get(viejo) || viejo
  if (nuevo.startsWith('..')) return url
  if (!existe(nuevo)) { rotos.add(`${antes}: ${url}`); return url }
  if (antes === ahora && nuevo === viejo) return url
  const r = relativa(ahora, nuevo)
  // En Markdown un espacio rompe el enlace; dentro de <…> y en atributos HTML se admite.
  return (real === ruta && (crudo || !/[\s()]/.test(r)) ? r : encodeURI(r).replace(/\(/g, '%28').replace(/\)/g, '%29')) + cola
}
function reescribir(texto, antes, ahora, esMd) {
  let r = texto
  // Las URL ya tratadas se apartan, para que el cambio de rutas citadas no las toque otra vez.
  const hechas = []
  const url = (u, crudo) => `\0${hechas.push(enlace(u, antes, ahora, crudo)) - 1}\0`
  if (esMd) {
    r = r.replace(/(\]\(\s*)(?:<([^>\n]+)>|([^()\s<>]+(?:\([^()\s]*\)[^()\s<>]*)*))((?:\s+(?:"[^"\n]*"|'[^'\n]*'))?\s*\))/g, (_, a, b, c, z) => b ? `${a}<${url(b, true)}>${z}` : `${a}${url(c)}${z}`)
      .replace(/^( {0,3}\[(?!\^)[^\]\n]+\]:[ \t]+)(?:<([^>\n\0]+)>|([^\s<>[\0]+))(?=\s|$)/gm, (_, a, b, c) => b ? `${a}<${url(b, true)}>` : a + url(c))
      .replace(/(<(?:img|a|source)\b[^>]*?\b(?:src|href)=)(["'])([^"'\n]+)\2/gi, (_, a, q, u) => a + q + url(u, true) + q)
  }
  // Rutas citadas desde la raíz (`docs/…`, referencias de tareas, código), salvo las que son de otra carpeta docs/ junto al fichero.
  const esc = DOCS.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return r.replace(new RegExp(`(^|[^\\w/.-])((?:\\./)?)(${esc}/[\\w\\u00C0-\\u017F./-]*[\\w\\u00C0-\\u017F/])`, 'gm'), (todo, p, punto, ruta) => {
    const limpia = ruta.replace(/\/$/, '')
    if (!mapa.has(limpia) || (punto && posix.dirname(antes) !== '.') || (posix.dirname(antes) !== '.' && existsSync(join(raiz, posix.dirname(antes), limpia)))) return todo
    return p + punto + mapa.get(limpia) + (ruta.endsWith('/') || limpia === `${DOCS}/hallazgos.md` ? '/' : '')
  }).replace(/\0(\d+)\0/g, (_, i) => hechas[i])
}
const sinRestos = (f, antes, despues) => { if (despues.includes('\0') && !antes.includes('\0')) problemas.push(`${f}: un enlace no se ha podido reescribir`) }
for (const s of salidas) { s.final = reescribir(s.texto, s.origen, s.destino, true); sinRestos(s.origen, s.texto, s.final) }
const TEXTO = /\.(md|mjs|cjs|js|jsx|ts|tsx|py|sh|sql|toml|ya?ml|json|html|css)$|(^|\/)Makefile$/
const editados = []
const quedan = []
for (const f of seguidos.filter(x => TEXTO.test(x) && !borrados.has(x) && !esEnlace(x) && !(conservado(x) && x.startsWith(DOCS + '/') && !x.endsWith('.md')))) {
  const crudo = readFileSync(join(raiz, f))
  const t = leer(f)
  if (t === null) { if (crudo.includes(`${DOCS}/`)) avisos.push(`${f}: no es UTF-8 y cita ${DOCS}/: revísalo a mano`); continue }
  const n = reescribir(t, f, f, f.endsWith('.md'))
  sinRestos(f, t, n)
  quedan.push([f, n])
  if (n !== t) editados.push({ f, texto: (crudo[0] === 0xEF && crudo[1] === 0xBB ? '\uFEFF' : '') + (crudo.includes('\r\n') ? n.replace(/\n/g, '\r\n') : n) })
}

// 3. Informe y escritura.
const cuenta = t => salidas.filter(s => s.tipo === t).length
const bloque = (titulo, l) => { if (l.length) console.log(`${titulo} (${l.length}):\n  ${l.join('\n  ')}`) }
console.log(`Proyecto: ${raiz}`)
console.log(`Decisiones: ${decisiones.length} ficheros → ${cuenta('decisión')}`)
console.log(`Hallazgos: ${cuenta('hallazgo')} · Documentos: ${cuenta('documento')} · Eliminados: ${eliminados.size}`)
console.log(`Se quedan en ${DOCS}/: ${enDocs.filter(f => !borrados.has(f)).length} ficheros`)
console.log(`Ficheros con rutas actualizadas: ${editados.length}`)
for (const s of salidas.filter(x => x.tipo !== 'hallazgo')) console.log(`  ${s.origen} → ${s.destino}`)
const citas = new Set()
const reCita = new RegExp(`(?<![\\w/.-])(?:\\./)?${DOCS.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}/[\\w\\u00C0-\\u017F./<>-]+`, 'g')
for (const [f, t] of [...salidas.map(s => [s.destino, s.final]), ...quedan]) for (const r of t.match(reCita) || []) {
  const limpia = posix.normalize(r).replace(/[/.]+$/, '')
  if (!existe(limpia) && !finales.has(posix.join(posix.dirname(f), limpia)) && !existsSync(join(raiz, posix.dirname(f), limpia))) citas.add(`${f}: ${r}`)
}
bloque('Enlaces que ya estaban rotos o se quedan sin destino', [...rotos])
bloque(`Rutas de ${DOCS}/ sin destino, para revisar a mano`, [...citas])
bloque('Avisos', avisos)
bloque('Problemas: hasta resolverlos no se aplica', problemas)
if (!aplicar) { console.log('\nEnsayo: no se ha cambiado nada.'); process.exit(0) }
if (problemas.length) salir('\nNo se ha cambiado nada: resuelve antes los problemas.')

for (const s of salidas) { mkdirSync(dirname(join(raiz, s.destino)), { recursive: true }); writeFileSync(join(raiz, s.destino), s.final) }
for (const e of editados) writeFileSync(join(raiz, e.f), e.texto)
for (const f of borrados) rmSync(join(raiz, f))
for (const f of borrados) for (let d = posix.dirname(f); d !== '.'; d = posix.dirname(d)) { if (!existsSync(join(raiz, d))) continue; if (readdirSync(join(raiz, d)).length) break; rmdirSync(join(raiz, d)) }
console.log('\nAplicado. Comprueba con «backlog doctor», «backlog decision list» y «git diff --stat».')
