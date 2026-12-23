#!/usr/bin/env node
// Prueba de scripts/migrar-a-backlog.mjs sobre un proyecto inventado, en una carpeta temporal. Sin dependencias.
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const MIGRADOR = join(dirname(fileURLToPath(import.meta.url)), 'migrar-a-backlog.mjs')
const base = mkdtempSync(join(tmpdir(), 'migrador-'))
let p = join(base, 'proyecto')
const otro = join(base, 'otro')
const escribir = (f, t) => { mkdirSync(dirname(join(p, f)), { recursive: true }); writeFileSync(join(p, f), t) }
const leer = f => readFileSync(join(p, f), 'utf8').replace(/\r\n/g, '\n')
const git = (...a) => { const r = spawnSync('git', a, { cwd: p, encoding: 'utf8' }); assert.equal(r.status, 0, r.stderr); return r.stdout }
const migrar = (args, cwd = otro) => spawnSync(process.execPath, [MIGRADOR, ...args], { cwd, encoding: 'utf8' })

try {
  mkdirSync(p); mkdirSync(otro)
  escribir('backlog/config.yml', 'project_name: "x"\n')
  escribir('backlog/tasks/t-1 - Algo.md', '---\nid: T-1\ntitle: Algo\nreferences:\n  - docs/plans/uno.md\n---\n')
  escribir('CLAUDE.md', 'Decisiones: `docs/decisiones/`. Hallazgos: `docs/hallazgos.md`. Ver [glosario](docs/GLOSSARY.md).\n')
  escribir('docs/decisiones/README.md', '# Decisiones\n')
  escribir('docs/decisiones/0001-sondeo.md', '# 0001 · Sondeo: cada hora\n\nEstado: sustituida por la [0002](0002-avisos.md)\nFecha: 2026-01-02 · Tipo: ADR\n\n## Contexto\nHacía falta.\n\n## Decisión\nSondear.\n\n## Un apartado propio\nTexto propio.\n')
  escribir('docs/decisiones/0002-avisos.md', '# 0002 · Avisos\n\nEstado: aceptada (por el usuario, 2026-02-03)\nFecha: 2026-02-03 · Tipo: ADR\n\n## Contexto\nVer el [plan](../plans/uno.md#pasos).\n\n## Decisión\nRecibir avisos.\n\n## Consecuencias\nMenos llamadas.\n')
  escribir('docs/hallazgos.md', '# Hallazgos\n\n### 2026-01-05 · La API corta a 100\n- **Evidencia:** probado.\n\n### 2026-01-06 · La hora es UTC\n- **Evidencia:** probado.\n')
  escribir('docs/GLOSSARY.md', '# Glosario\n\nTérmino.\n')
  escribir('docs/plans/uno.md', '# Plan uno\n\n## Pasos\nSegún la [0001](../decisiones/0001-sondeo.md).\n')
  escribir('docs/pantallas/README.md', '# Pantallas\n\nDel [plan](../plans/uno.md).\n')
  git('init', '-q'); git('config', 'user.email', 'prueba@example.com'); git('config', 'user.name', 'prueba'); git('config', 'core.autocrlf', 'false')
  git('add', '-A'); git('commit', '-qm', 'base')

  // La ruta es obligatoria y se respeta con y sin --opciones: antes, sin ellas, miraba la carpeta actual.
  assert.equal(migrar([]).status, 1)
  assert.equal(migrar(['--aplicar'], p).status, 1)
  const ensayo = migrar([p])
  assert.equal(ensayo.status, 0, ensayo.stderr)
  assert.match(ensayo.stdout, /Decisiones: 2 ficheros → 2/)
  assert.equal(git('status', '--porcelain'), '', 'el ensayo no cambia nada')

  const opciones = join(base, 'opciones.json')
  writeFileSync(opciones, JSON.stringify({ conservar: ['pantallas/'], eliminar: ['decisiones/README.md'], documentos: { 'plans/uno.md': { destino: 'planes/uno.md', etiquetas: ['plan'] } } }))
  escribir('sucio.txt', 'x')
  assert.equal(migrar([p, '--opciones', opciones, '--aplicar']).status, 1, 'con cambios pendientes no aplica')
  rmSync(join(p, 'sucio.txt'))
  const r = migrar([p, '--opciones', opciones, '--aplicar'])
  assert.equal(r.status, 0, r.stderr + r.stdout)

  const uno = leer('backlog/decisions/Sondeo-cada-hora.md')
  assert.match(uno, /^id: decision-1$/m); assert.match(uno, /^status: superseded$/m); assert.match(uno, /^superseded_by: decision-2$/m)
  assert.match(uno, /^date: '2026-01-02T/m); assert.match(uno, /Texto propio\./, 'los apartados propios se conservan')
  assert.match(uno, /^title: 'Sondeo: cada hora'$/m)
  const dos = leer('backlog/decisions/Avisos.md')
  assert.match(dos, /^status: accepted$/m); assert.match(dos, /\]\(\.\.\/docs\/planes\/uno\.md#pasos\)/)
  assert.equal(readdirSync(join(p, 'backlog/docs/hallazgos')).length, 2)
  assert.match(leer('backlog/docs/planes/uno.md'), /\]\(\.\.\/\.\.\/decisions\/Sondeo-cada-hora\.md\)/)
  assert.match(leer('docs/pantallas/README.md'), /\]\(\.\.\/\.\.\/backlog\/docs\/planes\/uno\.md\)/, 'lo que se conserva también actualiza sus enlaces')
  assert.equal(leer('CLAUDE.md'), 'Decisiones: `backlog/decisions/`. Hallazgos: `backlog/docs/hallazgos/`. Ver [glosario](backlog/docs/glosario.md).\n')
  assert.match(leer('backlog/tasks/t-1 - Algo.md'), /- backlog\/docs\/planes\/uno\.md/)
  assert.deepEqual(readdirSync(join(p, 'docs')), ['pantallas'])
  assert.ok(!existsSync(join(otro, 'backlog')))

  // Casos difíciles, cada uno en un proyecto nuevo. «mal»: no aplica y no toca nada. Si no, devuelve la salida.
  let n = 0
  const caso = (ficheros, op, mal) => {
    p = join(base, 'caso' + ++n); mkdirSync(p)
    escribir('backlog/config.yml', 'project_name: "x"\n')
    for (const [k, v] of Object.entries(ficheros)) escribir(k, v)
    git('init', '-q'); git('config', 'user.email', 'prueba@example.com'); git('config', 'user.name', 'prueba'); git('config', 'core.autocrlf', 'false')
    git('add', '-A'); git('commit', '-qm', 'base')
    writeFileSync(opciones, JSON.stringify(op || {}))
    const r = migrar([p, '--opciones', opciones, '--aplicar'])
    assert.equal(r.status, mal ? 1 : 0, 'caso ' + n + ': ' + r.stdout + r.stderr)
    if (mal) { assert.match(r.stdout + r.stderr, mal); assert.equal(git('status', '--porcelain'), '', 'caso ' + n) }
    return r.stdout
  }
  const dec = (estado, resto = '') => '# 0001 · Uno\n\nEstado: ' + estado + '\nFecha: 2026-01-01 · Tipo: ADR\n' + resto + '\n## Decisión\nSí.\n'

  // Hallazgos: lo que no es una entrada con fecha no se pierde, y el código no parte entradas.
  caso({ 'docs/hallazgos.md': '# Hallazgos\n\nIntro útil.\n\n### 2026-01-01 · Uno\nA\n~~~sh\n### no es cabecera\n~~~\nB\n\n### Sin fecha\nC\n\n## Descartados\nD\n' })
  assert.match(leer('backlog/docs/hallazgos/Uno.md'), /### no es cabecera\n~~~\nB/)
  assert.match(leer('backlog/docs/hallazgos/resto.md'), /Intro útil\.[^]*### Sin fecha\n\nC[^]*## Descartados\nD/)
  // Estados: los claros se traducen; los dudosos paran hasta que las opciones los resuelvan.
  for (const [e, r] of [['rechazada', 'rejected'], ['obsoleta', 'superseded'], ['propuesta', 'proposed']]) { caso({ 'docs/decisiones/0001-a.md': dec(e) }); assert.match(leer('backlog/decisions/Uno.md'), new RegExp('^status: ' + r + '$', 'm')) }
  for (const e of ['sustituida en parte por la 0002', 'sustituida por acuerdo del 2026-03-01', 'sustituida por la 0009', 'en duda', 'aceptada; sustituida por la 0002', 'sustituida por la 0001 solo en la parte de colas', 'aceptada en parte, pendiente el resto', 'aceptada (salvo colas)', 'aceptada (anulada por la 0002)', 'aceptada (con reservas)', 'aceptada (el usuario la revocó el 2026-02-03)', 'propuesta (aceptada por el usuario, 2026-02-03)']) caso({ 'docs/decisiones/0001-a.md': dec(e) }, {}, /Problemas/)
  for (const e of ['aceptada (por el usuario, 2026-02-03)', 'aceptada (2026-02-03)', 'aceptada (pedida por el usuario).']) caso({ 'docs/decisiones/0001-a.md': dec(e) })
  caso({ 'docs/decisiones/0001-a.md': dec('en duda') }, { estados: { 'decisiones/0001-a.md': { estado: 'accepted' } } })
  caso({ 'docs/decisiones/0001-a.md': '# 0001 · Uno\n\n- **Estado:** aceptada\n- **Fecha:** 2026-01-01\n\n## Decisión\nSí.\n' })
  assert.match(leer('backlog/decisions/Uno.md'), /^date: '2026-01-01T[^]*^status: accepted$/m)
  // Decisiones: ni una línea de menos, y cada apartado en su sitio.
  caso({ 'docs/decisiones/0001-a.md': dec('aceptada', 'Tipo de cambio: 1,08.\nFecha límite: junio.\nSustituye a: la anterior\n\n## Decisiones descartadas\nSondeo.\n\n## Contexto: urgencia\nPrisa.\n') })
  assert.match(leer('backlog/decisions/Uno.md'), /Tipo de cambio: 1,08\.\nFecha límite: junio\.\nSustituye a: la anterior[^]*### Decisiones descartadas\n\nSondeo\.[^]*### Contexto: urgencia/)
  caso({ 'docs/decisiones/0001-a.md': dec('aceptada', 'Estado del proveedor: pendiente.\nEstado actual: en pruebas.\nEstado: otro\n') })
  assert.match(leer('backlog/decisions/Uno.md'), /Estado original: aceptada · Tipo: ADR\n\nEstado del proveedor: pendiente\.\nEstado actual: en pruebas\.\nEstado: otro\n/)
  for (const d of ['2026-13-45', '2026-02-30']) caso({ 'docs/hallazgos.md': `### ${d} · Uno\nA\n` }, {}, new RegExp(`fecha ${d} no existe`))
  caso({ 'docs/decisiones/0001-a.md': dec('aceptada'), 'docs/decisiones/0001-b.md': dec('aceptada') }, {}, /número 1/)
  caso({ 'docs/decisiones/0001-a.md': dec('aceptada'), 'backlog/decisions/x.md': '---\nid: decision-1\n---\n' }, {}, /número 1/)
  // Nada fuera de docs/ y backlog/docs/, ni opciones mal escritas en silencio.
  const doc = { 'docs/a.md': '# A\n\ntexto\n', 'LEEME.md': 'x\n' }
  for (const op of [{ eliminar: ['../LEEME.md'] }, { eliminar: ['../../x'] }, { documentos: { 'a.md': { destino: '../../../x.md' } } }, { documentos: { 'a.md': { destino: 'x' } } }, { documentos: { 'z.md': {} } }, { conserva: ['a.md'] }, { conservar: ['z'] }, { sustituir: { 'a.md': 'LEEME.md' } }, { eliminar: ['a.md'], sustituir: { 'a.md': 'no-existe.md' } }]) caso(doc, op, /Problemas/)
  assert.equal(migrar([p, '--opcion', opciones, '--aplicar']).status, 1)
  writeFileSync(opciones, JSON.stringify({ conservar: ['a.md'] }))
  assert.equal(migrar([p, '--opciones=' + opciones, '--aplicar']).status, 0); assert.ok(existsSync(join(p, 'docs/a.md')))
  caso({ '.gitignore': 'docs/\n', 'docs/a.md': 'x\n' }, {}, /no sigue ningún fichero/)
  // Documentos y enlaces.
  caso({ 'docs/a b.md': '# AB\n', 'docs/img/mi foto.png': 'x', 'docs/a.md': 'Sin título.\n\n~~~sh\n# instalar\n~~~\n![i](img/mi%20foto.png) [t](b.md "título") <img src="img/mi foto.png">\n\n[ref]: b.md\n', 'docs/b.md': '# 2026-01-02\n\nb\n', 'packages/api/README.md': '[g](docs/a.md) y docs/a.md\n', 'packages/api/docs/a.md': 'otro\n' }, { documentos: { 'a.md': { destino: 'x/a.md' }, 'b.md': { destino: 'y/b.md' } } })
  assert.equal(leer('backlog/docs/x/a.md').split('---\n')[2], 'Sin título.\n\n~~~sh\n# instalar\n~~~\n![i](../../../docs/img/mi%20foto.png) [t](../y/b.md "título") <img src="../../../docs/img/mi foto.png">\n\n[ref]: ../y/b.md\n')
  assert.match(leer('backlog/docs/y/b.md'), /^title: '2026-01-02'$/m)
  assert.equal(leer('packages/api/README.md'), '[g](docs/a.md) y docs/a.md\n')
  caso({ 'docs/a.md': '# A\n', 'docs/n.md': '# N\n', 'backlog/tasks/t-1 - Algo.md': 'x\n', 'backlog/LEEME.md': '[a](../docs/a.md)\n', 'CLAUDE.md': '[n](docs/n.md) [m](<docs/n.md>) docs/a.md\n', 'src/x.js': "import t from './docs/a.md?raw'\n", 'i.js': "import t from './docs/a.md?raw'\n" }, { eliminar: ['n.md'], sustituir: { 'n.md': 'backlog/tasks/t-1 - Algo.md' } })
  assert.equal(leer('CLAUDE.md'), '[n](backlog/tasks/t-1%20-%20Algo.md) [m](<backlog/tasks/t-1 - Algo.md>) backlog/docs/a.md\n')
  assert.equal(leer('backlog/LEEME.md'), '[a](docs/a.md)\n')
  assert.match(leer('src/x.js'), /'\.\/docs\/a/); assert.match(leer('i.js'), /'\.\/backlog\/docs\/a/)
  // Los enlaces de notas al pie, de listas de tareas y seguidos no se pisan entre sí.
  const pie = '[^1]: [ext](https://example.com/x)\n[^2]: [int](docs/a.md) y docs/a.md\n[ref]: <docs/a.md> "t"\n[esp]: <docs/mi foto.png>\n[x]: [y](docs/a.md)\n- [ ] [a](docs/a.md)[b](docs/a.md)\n[![i](docs/i.png)](docs/a.md)\n'
  caso({ 'docs/a.md': '# A\n\n[^1]: [B](b.md)\n', 'docs/b.md': '# B\n', 'docs/i.png': 'x', 'docs/mi foto.png': 'x', 'CLAUDE.md': pie }, { documentos: { 'b.md': { destino: 'x/b.md' } } })
  assert.equal(leer('CLAUDE.md'), pie.replaceAll('docs/a.md', 'backlog/docs/a.md'))
  assert.match(leer('backlog/docs/a.md'), /^\[\^1\]: \[B\]\(x\/b\.md\)$/m)
  // Carpetas citadas, latin1 y nombres largos.
  const informe = caso({ 'docs/plans/README.md': '# I\n', 'docs/plans/uno.md': '# ' + 'largo '.repeat(80) + '\n\nx\n', 'docs/decisiones/0001-a.md': dec('aceptada').replace('Uno', 'largo '.repeat(80)), 'CLAUDE.md': 'En docs/plans/ y ./docs/plans/uno.md\n', 'src/a.py': Buffer.from('# a\xf1o docs/plans/uno.md\n', 'latin1') }, { eliminar: ['plans/README.md'], documentos: { 'plans/uno.md': { destino: 'planes/uno.md' } } })
  assert.equal(leer('CLAUDE.md'), 'En backlog/docs/planes/ y ./backlog/docs/planes/uno.md\n')
  assert.match(informe, /src\/a\.py: no es UTF-8/); assert.ok(readFileSync(join(p, 'src/a.py')).includes(0xf1))
  console.log('Migrador: correcto (' + n + ' casos difíciles)')
} finally {
  rmSync(base, { recursive: true, force: true })
}
