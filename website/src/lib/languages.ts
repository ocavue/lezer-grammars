import { basename, extname } from 'node:path'

import type { Parser } from '@lezer/common'

import { REPO_URL } from './links.ts'

interface PackageJSON {
  name: string
  version: string
  description: string
}

interface UsageExample {
  caption: string
  code: string
}

interface Sample {
  file: string
  text: string
}

export interface Language {
  id: string
  href: string
  sourceURL: string
  name: string
  packageName: string
  version: string
  extension: string
  samples: Sample[]
  parser: Parser
  usage: UsageExample[]
}

const packages = import.meta.glob<PackageJSON>('../../../grammars/*/package.json', {
  eager: true,
  import: 'default',
})
const samples = import.meta.glob<string>('../../../grammars/*/test/samples/*', {
  eager: true,
  query: '?raw',
  import: 'default',
})
const readmes = import.meta.glob<string>('../../../grammars/*/README.md', {
  eager: true,
  query: '?raw',
  import: 'default',
})
const parsers = import.meta.glob<Parser>('../../../grammars/*/src/index.ts', {
  eager: true,
  import: 'parser',
})

const DIR = /\/grammars\/([^/]+)\//
const DESCRIPTION = /^(.+) grammar for Lezer$/

function getId(path: string): string {
  const id = DIR.exec(path)?.[1]
  if (!id) {
    throw new Error(`Unexpected grammar path: ${path}`)
  }
  return id
}

function rankSample(file: string): number {
  if (file.startsWith('demo.')) {
    return 0
  }
  return file.startsWith('errors.') ? 2 : 1
}

function collectSamples(id: string): Sample[] {
  return Object.entries(samples)
    .filter(([path]) => getId(path) === id && !basename(path).startsWith('crlf.'))
    .map(([path, text]) => ({ file: basename(path), text }))
    .toSorted((a, b) => rankSample(a.file) - rankSample(b.file) || b.text.length - a.text.length)
}

const MARKDOWN_LINK = /\[([^\]]+)\]\([^)]+\)/g
const FENCE = /^```.*\n([\s\S]*?)\n```$/gm

function extractUsage(readme: string): UsageExample[] {
  const section = readme
    .replaceAll('\r\n', '\n')
    .split(/^## /m)
    .find((part) => part.startsWith('Usage\n'))
  if (!section) {
    return []
  }
  const examples: UsageExample[] = []
  let last = 'Usage\n'.length
  for (const match of section.matchAll(FENCE)) {
    const caption = section.slice(last, match.index).trim().replaceAll(MARKDOWN_LINK, '$1')
    examples.push({ caption, code: match[1] })
    last = match.index + match[0].length
  }
  return examples
}

function loadLanguage(packagePath: string, pkg: PackageJSON): Language {
  const id = getId(packagePath)
  const languageSamples = collectSamples(id)
  if (languageSamples.length === 0 || rankSample(languageSamples[0].file) === 2) {
    throw new Error(`grammars/${id} needs a sample for the website: add test/samples/demo.<ext>`)
  }
  const parser = parsers[`../../../grammars/${id}/src/index.ts`]
  if (!parser) {
    throw new Error(`grammars/${id}/src/index.ts must export a parser`)
  }
  const name = DESCRIPTION.exec(pkg.description)?.[1]
  if (!name) {
    throw new Error(`grammars/${id}/package.json: description must be "<Name> grammar for Lezer"`)
  }
  return {
    id,
    href: `/langs/${id}/`,
    sourceURL: `${REPO_URL}/tree/master/grammars/${id}`,
    name,
    packageName: pkg.name,
    version: pkg.version,
    extension: extname(languageSamples[0].file),
    samples: languageSamples,
    parser,
    usage: extractUsage(readmes[`../../../grammars/${id}/README.md`] ?? ''),
  }
}

export const languages: Language[] = Object.entries(packages)
  .map(([path, pkg]) => loadLanguage(path, pkg))
  .sort((a, b) => a.name.localeCompare(b.name, 'en', { sensitivity: 'base' }))

export function findLanguage(id: string): Language | undefined {
  return languages.find((language) => language.id === id)
}
