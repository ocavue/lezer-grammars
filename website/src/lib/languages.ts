import type { Parser } from '@lezer/common'

interface PackageJSON {
  name: string
  version: string
  description: string
}

interface UsageExample {
  caption: string
  code: string
}

export interface Language {
  id: string
  name: string
  packageName: string
  version: string
  sampleFile: string
  sample: string
  parser: Parser
  usage: UsageExample[]
}

const packages = import.meta.glob<PackageJSON>('../../../grammars/*/package.json', {
  eager: true,
  import: 'default',
})
const samples = import.meta.glob<string>('../../../grammars/*/test/samples/demo.*', {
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

function getId(path: string): string {
  const id = DIR.exec(path)?.[1]
  if (!id) {
    throw new Error(`Unexpected grammar path: ${path}`)
  }
  return id
}

function findEntry<T>(entries: Record<string, T>, id: string): [string, T] | undefined {
  return Object.entries(entries).find(([path]) => getId(path) === id)
}

const MARKDOWN_LINK = /\[([^\]]+)\]\([^)]+\)/g
const FENCE = /^```\w*\n([\s\S]*?)\n```$/gm

function extractUsage(readme: string): UsageExample[] {
  const section = readme.split(/^## /m).find((part) => part.startsWith('Usage\n'))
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
  const sample = findEntry(samples, id)
  if (!sample) {
    throw new Error(`grammars/${id} needs a sample for the website: add test/samples/demo.<ext>`)
  }
  const parser = findEntry(parsers, id)?.[1]
  if (!parser) {
    throw new Error(`grammars/${id}/src/index.ts must export a parser`)
  }
  return {
    id,
    name: pkg.description.replace(/ grammar for Lezer$/, ''),
    packageName: pkg.name,
    version: pkg.version,
    sampleFile: sample[0].slice(sample[0].lastIndexOf('/') + 1),
    sample: sample[1],
    parser,
    usage: extractUsage(findEntry(readmes, id)?.[1] ?? ''),
  }
}

export const languages: Language[] = Object.entries(packages)
  .map(([path, pkg]) => loadLanguage(path, pkg))
  .sort((a, b) => a.name.localeCompare(b.name, 'en', { sensitivity: 'base' }))

export function findLanguage(id: string): Language | undefined {
  return languages.find((language) => language.id === id)
}
