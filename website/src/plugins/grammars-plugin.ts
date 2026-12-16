import fs from 'node:fs'
import path from 'node:path'

import type { Plugin, ViteDevServer } from 'vite'

const VIRTUAL_INDEX_ID = 'virtual:lezer-grammars'
const RESOLVED_INDEX_ID = `\0${VIRTUAL_INDEX_ID}`
const VIRTUAL_SAMPLES_PREFIX = 'virtual:lezer-grammars/samples/'
const RESOLVED_SAMPLES_PREFIX = `\0${VIRTUAL_SAMPLES_PREFIX}`
const MAX_SAMPLE_BYTES = 65_536

const DISPLAY_NAME_OVERRIDES: Readonly<Record<string, string>> = {
  angular: 'Angular',
  bash: 'Bash',
  cpp: 'C++',
  css: 'CSS',
  diff: 'Diff',
  dockerfile: 'Dockerfile',
  dotenv: 'Dotenv',
  gitignore: '.gitignore',
  go: 'Go',
  graphql: 'GraphQL',
  hcl: 'HCL',
  html: 'HTML',
  http: 'HTTP',
  ini: 'INI',
  java: 'Java',
  javascript: 'JavaScript',
  jinja: 'Jinja',
  json: 'JSON',
  json5: 'JSON5',
  less: 'Less',
  liquid: 'Liquid',
  lua: 'Lua',
  makefile: 'Makefile',
  markdown: 'Markdown',
  nginx: 'Nginx',
  php: 'PHP',
  properties: 'Properties',
  protobuf: 'Protobuf',
  python: 'Python',
  rust: 'Rust',
  sass: 'Sass',
  shellsession: 'Shell Session',
  sql: 'SQL',
  svelte: 'Svelte',
  toml: 'TOML',
  vue: 'Vue',
  wast: 'WebAssembly',
  xml: 'XML',
  yaml: 'YAML',
}

interface PackageJson {
  name?: string
  description?: string
  dependencies?: Record<string, string>
  exports?: Record<string, unknown>
}

interface DiscoveredSample {
  name: string
  content: string
  isErrorSample: boolean
}

interface DiscoveredGrammar {
  id: string
  name: string
  packageName: string
  importPath: string
  moduleSpecifier: string
  origin: 'custom' | 'official'
  upstream: string | null
  extensions: string[]
  samples: DiscoveredSample[]
  defaultSampleName: string
  githubPath: string
}

function readJsonFile(filePath: string): PackageJson {
  const raw = fs.readFileSync(filePath, 'utf8')
  return JSON.parse(raw) as PackageJson
}

function deriveDisplayName(id: string, description: string | undefined): string {
  const override = DISPLAY_NAME_OVERRIDES[id]
  if (override) return override

  if (description) {
    const suffix = ' grammar for Lezer'
    const trimmed = description.trim()
    if (trimmed.toLowerCase().endsWith(suffix.toLowerCase())) {
      const candidate = trimmed.slice(0, -suffix.length).trim()
      if (candidate) return candidate
    }
  }

  return id
    .split(/[-_]/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}

function detectOrigin(
  grammarDir: string,
  pkg: PackageJson,
): { origin: 'custom' | 'official'; upstream: string | null } {
  const srcDir = path.join(grammarDir, 'src')
  if (fs.existsSync(srcDir)) {
    const srcFiles = fs.readdirSync(srcDir)
    if (srcFiles.some((file) => file.endsWith('.grammar'))) {
      return { origin: 'custom', upstream: null }
    }
  }

  const deps = Object.keys(pkg.dependencies ?? {})
  const upstream =
    deps.find((dep) => {
      return (
        dep.startsWith('@lezer/') &&
        dep !== '@lezer/common' &&
        dep !== '@lezer/lr' &&
        dep !== '@lezer/highlight'
      )
    }) ??
    deps.find((dep) => dep.startsWith('@codemirror/lang-')) ??
    null

  if (upstream) {
    return { origin: 'official', upstream }
  }
  return { origin: 'custom', upstream: null }
}

function isErrorFileName(name: string): boolean {
  return /^errors?(?:\.|$)/i.test(name)
}

function isRedundantFixtureName(name: string): boolean {
  return /^crlf(?:\.|$)/i.test(name)
}

function scoreSampleForDefault(sample: DiscoveredSample): number {
  const base = sample.name.replace(/\.[^.]+$/, '').toLowerCase()
  if (base === 'demo' || base === 'sample') return 1000
  if (base === 'typical') return 900
  if (base === 'values') return 800
  if (sample.isErrorSample) return -100
  if (base === 'whitespace' || base === 'empty') return -50

  const lineCount = sample.content.split('\n').length
  if (lineCount >= 12 && lineCount <= 80) {
    return 500 + lineCount
  }
  return 100 + Math.min(lineCount, 120)
}

function discoverSamples(grammarDir: string): DiscoveredSample[] {
  const candidates = [path.join(grammarDir, 'samples'), path.join(grammarDir, 'test', 'samples')]
  const found = new Map<string, DiscoveredSample>()

  for (const dir of candidates) {
    if (!fs.existsSync(dir)) continue
    const entries = fs.readdirSync(dir, { withFileTypes: true })
    for (const entry of entries) {
      if (!entry.isFile()) continue
      if (entry.name.startsWith('.')) continue
      if (isRedundantFixtureName(entry.name)) continue
      if (found.has(entry.name)) continue

      const filePath = path.join(dir, entry.name)
      const stat = fs.statSync(filePath)
      if (stat.size > MAX_SAMPLE_BYTES) continue

      const raw = fs.readFileSync(filePath)
      if (raw.includes(0)) continue

      const content = raw.toString('utf8').replaceAll('\r\n', '\n')
      found.set(entry.name, {
        name: entry.name,
        content,
        isErrorSample: isErrorFileName(entry.name),
      })
    }
  }

  const samples = Array.from(found.values())
  if (samples.length === 0) {
    return []
  }

  samples.sort((a, b) => {
    const scoreDiff = scoreSampleForDefault(b) - scoreSampleForDefault(a)
    if (scoreDiff !== 0) return scoreDiff
    if (a.isErrorSample !== b.isErrorSample) return a.isErrorSample ? 1 : -1
    return a.name.localeCompare(b.name)
  })

  return samples
}

function extractExtensions(samples: DiscoveredSample[], id: string): string[] {
  const extensions = new Set<string>()
  for (const sample of samples) {
    const ext = path.extname(sample.name).toLowerCase()
    if (ext) {
      extensions.add(ext)
    }
  }
  if (extensions.size === 0) {
    extensions.add(`.${id.toLowerCase()}`)
  }
  const preferredExt = `.${id.toLowerCase()}`
  return Array.from(extensions).sort((a, b) => {
    if (a === preferredExt) return -1
    if (b === preferredExt) return 1
    return a.localeCompare(b)
  })
}

function readUmbrellaExports(repoRoot: string): ReadonlySet<string> {
  const umbrellaPkgPath = path.join(repoRoot, 'packages', 'lezer-grammars', 'package.json')
  if (!fs.existsSync(umbrellaPkgPath)) {
    return new Set()
  }
  const pkg = readJsonFile(umbrellaPkgPath)
  const keys = Object.keys(pkg.exports ?? {})
  return new Set(keys)
}

function discoverGrammars(repoRoot: string): DiscoveredGrammar[] {
  const grammarsRoot = path.join(repoRoot, 'grammars')
  const umbrellaSrcRoot = path.join(repoRoot, 'packages', 'lezer-grammars', 'src')
  const umbrellaExports = readUmbrellaExports(repoRoot)

  if (!fs.existsSync(grammarsRoot)) {
    return []
  }

  const dirs = fs
    .readdirSync(grammarsRoot, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith('.'))
    .map((entry) => entry.name)
    .sort((a, b) => a.localeCompare(b))

  const discovered: DiscoveredGrammar[] = []

  for (const id of dirs) {
    const grammarDir = path.join(grammarsRoot, id)
    const pkgPath = path.join(grammarDir, 'package.json')
    const entryPath = path.join(grammarDir, 'src', 'index.ts')
    if (!fs.existsSync(pkgPath) || !fs.existsSync(entryPath)) continue

    const pkg = readJsonFile(pkgPath)
    const packageName = pkg.name ?? `@lezer-grammars/${id}`
    const name = deriveDisplayName(id, pkg.description)
    const { origin, upstream } = detectOrigin(grammarDir, pkg)
    const rawSamples = discoverSamples(grammarDir)
    const extensions = extractExtensions(rawSamples, id)
    const samples: DiscoveredSample[] =
      rawSamples.length > 0
        ? rawSamples
        : [{ name: `sample.${id}`, content: '', isErrorSample: false }]

    const hasUmbrellaExport =
      umbrellaExports.has(`./${id}`) && fs.existsSync(path.join(umbrellaSrcRoot, `${id}.ts`))
    const importPath = hasUmbrellaExport ? `lezer-grammars/${id}` : packageName
    const moduleSpecifier = hasUmbrellaExport ? `lezer-grammars/${id}` : entryPath

    discovered.push({
      id,
      name,
      packageName,
      importPath,
      moduleSpecifier,
      origin,
      upstream,
      extensions,
      samples,
      defaultSampleName: samples[0].name,
      githubPath: `https://github.com/prosekit/lezer-grammars/tree/master/grammars/${id}`,
    })
  }

  return discovered
}

function pickDefaultGrammarId(grammars: DiscoveredGrammar[]): string {
  const preferred = ['javascript', 'toml', 'dockerfile', 'go', 'css']
  for (const candidate of preferred) {
    if (grammars.some((grammar) => grammar.id === candidate)) {
      return candidate
    }
  }
  return grammars[0]?.id ?? ''
}

function isRelevantGrammarPath(changedPath: string, grammarsRoot: string): boolean {
  const prefix = grammarsRoot.endsWith(path.sep) ? grammarsRoot : `${grammarsRoot}${path.sep}`
  if (changedPath !== grammarsRoot && !changedPath.startsWith(prefix)) {
    return false
  }
  const rel = path.relative(grammarsRoot, changedPath)
  const segments = rel.split(path.sep)
  if (segments.includes('dist') || segments.includes('snapshots') || segments.includes('.turbo')) {
    return false
  }
  return true
}

function invalidateGraph<TNode>(graph: {
  getModuleById: (id: string) => TNode | undefined
  idToModuleMap: Map<string, TNode>
  invalidateModule: (mod: TNode) => void
}): void {
  const indexMod = graph.getModuleById(RESOLVED_INDEX_ID)
  if (indexMod) {
    graph.invalidateModule(indexMod)
  }
  for (const [id, moduleNode] of graph.idToModuleMap) {
    if (id.startsWith(RESOLVED_SAMPLES_PREFIX)) {
      graph.invalidateModule(moduleNode)
    }
  }
}

function invalidateVirtualModules(server: ViteDevServer): void {
  const environments = server.environments ? Object.values(server.environments) : []
  if (environments.length > 0) {
    for (const env of environments) {
      invalidateGraph(env.moduleGraph)
    }
  } else {
    invalidateGraph(server.moduleGraph)
  }

  server.ws.send({ type: 'full-reload' })
}

export function grammarsPlugin(repoRoot: string): Plugin {
  let cached: DiscoveredGrammar[] | null = null

  function getGrammars(): DiscoveredGrammar[] {
    if (!cached) {
      cached = discoverGrammars(repoRoot)
    }
    return cached
  }

  return {
    name: 'lezer-grammars-discovery',
    configureServer(server) {
      const grammarsRoot = path.join(repoRoot, 'grammars')
      const umbrellaPkgPath = path.join(repoRoot, 'packages', 'lezer-grammars', 'package.json')
      server.watcher.add([grammarsRoot, umbrellaPkgPath])

      const invalidate = (changedFile: string): void => {
        if (changedFile !== umbrellaPkgPath && !isRelevantGrammarPath(changedFile, grammarsRoot)) {
          return
        }
        cached = null
        invalidateVirtualModules(server)
      }

      server.watcher.on('add', invalidate)
      server.watcher.on('change', invalidate)
      server.watcher.on('unlink', invalidate)
      server.watcher.on('addDir', invalidate)
      server.watcher.on('unlinkDir', invalidate)
    },
    resolveId(id) {
      if (id === VIRTUAL_INDEX_ID) {
        return RESOLVED_INDEX_ID
      }
      if (id.startsWith(VIRTUAL_SAMPLES_PREFIX)) {
        return `\0${id}`
      }
      return null
    },
    load(id) {
      if (id === RESOLVED_INDEX_ID) {
        const list = getGrammars()
        const defaultId = pickDefaultGrammarId(list)

        const meta = list.map((grammar) => ({
          id: grammar.id,
          name: grammar.name,
          packageName: grammar.packageName,
          importPath: grammar.importPath,
          origin: grammar.origin,
          upstream: grammar.upstream,
          extensions: grammar.extensions,
          defaultSampleName: grammar.defaultSampleName,
          githubPath: grammar.githubPath,
        }))

        const initialGrammar = list.find((grammar) => grammar.id === defaultId)
        const initialSample = initialGrammar?.samples[0] ?? null

        const parserLoaders = list
          .map((grammar) => {
            return `  ${JSON.stringify(grammar.id)}: () => import(${JSON.stringify(grammar.moduleSpecifier)}),`
          })
          .join('\n')

        const sampleLoaders = list
          .map((grammar) => {
            return `  ${JSON.stringify(grammar.id)}: () => import(${JSON.stringify(`${VIRTUAL_SAMPLES_PREFIX}${grammar.id}`)}).then((mod) => mod.samples),`
          })
          .join('\n')

        return `export const grammars = ${JSON.stringify(meta, null, 2)};
export const defaultGrammarId = ${JSON.stringify(defaultId)};
export const initialSample = ${JSON.stringify(initialSample)};
const parserLoaders = {
${parserLoaders}
};
const sampleLoaders = {
${sampleLoaders}
};
export function loadParser(id) {
  const loader = parserLoaders[id];
  if (!loader) {
    return Promise.reject(new Error('Unknown grammar: ' + id));
  }
  return loader();
}
export function loadSamples(id) {
  const loader = sampleLoaders[id];
  if (!loader) {
    return Promise.reject(new Error('Unknown grammar samples: ' + id));
  }
  return loader();
}
`
      }

      if (id.startsWith(RESOLVED_SAMPLES_PREFIX)) {
        const grammarId = id.slice(RESOLVED_SAMPLES_PREFIX.length)
        const grammar = getGrammars().find((item) => item.id === grammarId)
        const samples = grammar?.samples ?? []
        return `export const samples = ${JSON.stringify(samples)};`
      }

      return null
    },
  }
}
