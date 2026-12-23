#!/usr/bin/env node
// Ejecuta el CLI de Backlog.md sin pasar por lanzadores .cmd, que en Windows rechazan textos con saltos de
// línea o comillas. Un argumento «@file:<ruta>» se sustituye por el contenido de ese fichero (UTF-8).
// Uso: node backlog.mjs task edit T-1 --plan @file:borrador.md
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { execSync, spawnSync } from 'node:child_process'

const MAX = 30000 // Windows corta la línea de comandos en 32.767 caracteres

function salir(mensaje) {
  console.error(mensaje)
  process.exit(1)
}

function buscarCli() {
  const bin = dirname(process.execPath)
  const candidatos = [join(bin, 'node_modules'), join(bin, '..', 'lib', 'node_modules')]
  const enRaiz = raiz => join(raiz, 'backlog.md', 'cli.js')
  const directo = candidatos.map(enRaiz).find(existsSync)
  if (directo) return directo
  try {
    const global = enRaiz(execSync('npm root -g', { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim())
    if (existsSync(global)) return global
  } catch {}
  return null
}

const args = process.argv.slice(2).map(a => {
  if (!a.startsWith('@file:')) return a
  const ruta = a.slice('@file:'.length)
  if (!existsSync(ruta)) salir(`No existe el fichero ${ruta}. No se ha cambiado nada.`)
  const texto = readFileSync(ruta, 'utf8').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').trim()
  if (!texto) salir(`El fichero ${ruta} está vacío. No se ha cambiado nada.`)
  return texto
})
// Al pasar por Windows, cada comilla y cada barra invertida puede ocupar el doble.
const largo = args.reduce((n, a) => n + a.length + (a.match(/["\\]/g) || []).length + 3, 0)
if (process.platform === 'win32' && largo > MAX) {
  salir(`El texto tiene ${largo} caracteres y Windows admite unos ${MAX}. No se ha cambiado nada: divídelo y añade el resto con --append-plan o --append-notes.`)
}

const cli = buscarCli()
// Sin paquete npm (p. ej. Homebrew), «backlog» es un binario y no necesita rodeos.
const r = cli
  ? spawnSync(process.execPath, [cli, ...args], { stdio: 'inherit' })
  : spawnSync('backlog', args, { stdio: 'inherit' })
if (r.error?.code === 'ENOENT') salir('No se encuentra Backlog.md. Instálalo con: npm i -g backlog.md@2.0.5')
if (r.error) salir(`No se pudo ejecutar Backlog.md (${r.error.code}). Si el texto es largo, divídelo y añade el resto con --append-plan o --append-notes.`)
process.exitCode = r.status ?? 1
