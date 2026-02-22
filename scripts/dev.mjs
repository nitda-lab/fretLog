#!/usr/bin/env node
/**
 * Dev launcher: removes ELECTRON_RUN_AS_NODE before spawning electron-vite
 * (bun sets this variable which prevents Electron's built-in module from loading)
 */
import { spawn } from 'child_process'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const evBin = resolve(__dirname, '../node_modules/.bin/electron-vite')

// Remove the variable that causes Electron to run in Node.js-only mode
const env = { ...process.env }
delete env.ELECTRON_RUN_AS_NODE

const child = spawn(evBin, ['dev'], {
  stdio: 'inherit',
  env,
  shell: true
})

child.on('exit', (code) => process.exit(code ?? 0))
