import { readFileSync, writeFileSync } from 'node:fs'

const source = new URL('./tokens.json', import.meta.url)
const output = new URL('./tokens.css', import.meta.url)
const { tokens } = JSON.parse(readFileSync(source, 'utf8'))
const declarations = Object.entries(tokens).map(([name, { value }]) => `  --nh-${name}: ${value};`)
writeFileSync(output, ['/* Generated from tokens.json. */', ':where(.sf-theme-night-handheld) {', ...declarations, '}', ''].join('\n'))
