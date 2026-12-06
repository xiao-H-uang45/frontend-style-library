import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'

export function sha256Buffer(buffer) {
  return createHash('sha256').update(buffer).digest('hex')
}

export function sha256String(content) {
  return createHash('sha256').update(Buffer.from(content, 'utf8')).digest('hex')
}

export function sha256File(filePath) {
  return sha256Buffer(readFileSync(filePath))
}
