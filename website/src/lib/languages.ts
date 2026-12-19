import { readdirSync, readFileSync } from 'node:fs'
import { extname, join, resolve } from 'node:path'

import type { Parser } from '@lezer/common'

import { REPO_URL } from './links.ts'

interface PackageJSON {
  name: string
  version: string
  description: string
}

export const PREVIEW_LINES = 9

export interface Sample {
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
  filterText: string
  samples: Sample[]
  parser: Parser
}

const packages = import.meta.glob<PackageJSON>('../../../grammars/*/package.json', {
  eager: true,
  import: 'default',
})
const parsers = import.meta.glob<Parser>('../../../grammars/*/src/index.ts', {
  eager: true,
  import: 'parser',
})

export const GRAMMARS_DIR: string = resolve('../grammars')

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

// TODO: read the samples through Vite once Astro skips `?raw` modules in dev.
//
// What we want to write:
//
//   const samples = import.meta.glob<string>('../../../grammars/*/test/samples/*', {
//     eager: true,
//     query: '?raw',
//     import: 'default',
//   })
//
// This is the idiomatic way, and in `astro dev` it reloads the page when a
// sample file changes. Reading the files with `node:fs` loses that reload.
//
// The problem: in `astro dev`, Astro collects the CSS of each page by walking
// the module graph (`ensureModulesLoaded` in
// `@astrojs/vite-plugin-astro/dist/internal/vite-plugin-css/collect.js`,
// version 0.1.6). For `demo.go?raw`, Vite also records the plain `demo.go` as
// an imported module, and Astro fetches it without the `?raw` query. Vite then
// transforms the sample as source code:
//   - `grammars/go/test/samples/*.go`: "The above dynamic import cannot be
//     analyzed by Vite", because Go's `import ( "fmt" )` looks like `import()`.
//   - `grammars/css/test/samples/demo.css`: "Unable to resolve
//     `@import "reset.css"`", because Vite processes it as a real stylesheet.
// Astro catches these errors, so pages still render and `astro build` is not
// affected, but every dev session prints them. Astro's other graph walk,
// `crawlGraph`, already skips `?raw` modules; `ensureModulesLoaded` does not.
function collectSamples(id: string): Sample[] {
  const dir = join(GRAMMARS_DIR, id, 'test', 'samples')
  return readdirSync(dir)
    .filter((file) => !file.startsWith('crlf.'))
    .map((file) => ({ file, text: readFileSync(join(dir, file), 'utf8') }))
    .toSorted((a, b) => rankSample(a.file) - rankSample(b.file) || b.text.length - a.text.length)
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
  const extension = extname(languageSamples[0].file)
  return {
    id,
    href: `/playground/?lang=${id}`,
    sourceURL: `${REPO_URL}/tree/master/grammars/${id}`,
    name,
    packageName: pkg.name,
    version: pkg.version,
    extension,
    filterText: `${name} ${id} ${pkg.name} ${extension}`.toLowerCase(),
    samples: languageSamples,
    parser,
  }
}

export const languages: Language[] = Object.entries(packages)
  .map(([path, pkg]) => loadLanguage(path, pkg))
  .sort((a, b) => a.name.localeCompare(b.name, 'en', { sensitivity: 'base' }))

export function findLanguage(id: string): Language | undefined {
  return languages.find((language) => language.id === id)
}
