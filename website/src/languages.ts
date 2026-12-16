import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

import collection from '../../packages/lezer-grammars/package.json'

import { getLoader } from './parsers'
import wave from './wave.js.txt?raw'

const preferred: Record<string, string> = {
  dockerfile: 'node-app.dockerfile',
  ini: 'gitconfig.ini',
  toml: 'Cargo.toml',
}

export const languages = Object.keys(collection.exports).map((entry) => {
  const id = entry.slice(2)
  getLoader(id)
  const root = join(process.cwd(), '../grammars', id)
  const { description } = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')) as {
    description: string
  }
  const name = description.split(' grammar')[0]
  if (id === 'javascript') return { id, name, file: 'wave.js', text: wave.trimEnd() }
  const directory = join(root, 'test/samples')
  const files = readdirSync(directory)
    .filter((file) => !file.startsWith('.') && !/^(?:errors|crlf)\./.test(file))
    .sort()
  const file =
    preferred[id] ??
    files.find((name) => /^(?:typical|example|component|project)\./.test(name)) ??
    files[0]
  if (!file) throw new Error(`Add a sample in ${directory}`)
  const text = readFileSync(join(directory, file), 'utf8').trimEnd()
  return { id, name, file, text }
})
