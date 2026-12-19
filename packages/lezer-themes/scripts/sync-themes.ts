import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { themes as allTmThemes, type ThemeInfo } from 'tm-themes'

import { fromTextMateTheme } from '../src/textmate.ts'
import type { LezerTheme, RawTextMateTheme } from '../src/types.ts'

const ALLOWED_LICENSES = new Set(['MIT', 'Apache-2.0'])
const EXCLUDED_THEMES = new Set(['aurora-x'])
const NOTICE_SEPARATOR =
  '========================================================================================================='

interface ThemeMetaEntry {
  id: string
  displayName: string
  type: 'light' | 'dark'
}

function selectThemes(themes: readonly ThemeInfo[]): ThemeInfo[] {
  const selected: ThemeInfo[] = []

  for (const info of themes) {
    if (info.license && ALLOWED_LICENSES.has(info.license)) {
      selected.push(info)
      continue
    }

    const reason = `license: ${info.license ?? 'unknown'}`
    if (EXCLUDED_THEMES.has(info.name)) {
      console.log(`Skipping ${info.name} (${reason})`)
      continue
    }

    const message = `Unexpected excluded theme "${info.name}" (${reason}). Add it to EXCLUDED_THEMES if this is intentional.`
    console.warn(message)
    throw new Error(message)
  }

  return selected.toSorted((a, b) => a.name.localeCompare(b.name))
}

function formatThemeModule(theme: LezerTheme): string {
  return [
    `import type { LezerTheme } from '../types.ts'`,
    '',
    `export const theme: LezerTheme = ${JSON.stringify(theme, null, 2)}`,
    '',
  ].join('\n')
}

function generateThemeModules(
  themes: readonly ThemeInfo[],
  tmThemesPkgDir: string,
  outDir: string,
): ThemeMetaEntry[] {
  rmSync(outDir, { recursive: true, force: true })
  mkdirSync(outDir, { recursive: true })

  const entries: ThemeMetaEntry[] = []

  for (const meta of themes) {
    const rawPath = join(tmThemesPkgDir, 'themes', `${meta.name}.json`)
    const rawTheme = JSON.parse(readFileSync(rawPath, 'utf8')) as RawTextMateTheme
    const theme = fromTextMateTheme({
      ...rawTheme,
      name: meta.name,
      displayName: rawTheme.displayName ?? meta.displayName,
      type: rawTheme.type ?? meta.type,
    })

    writeFileSync(join(outDir, `${meta.name}.ts`), formatThemeModule(theme), 'utf8')
    entries.push({
      id: theme.name,
      displayName: theme.displayName ?? meta.displayName,
      type: theme.type,
    })
  }

  return entries
}

function generateThemesMetaFile(entries: readonly ThemeMetaEntry[], outPath: string): void {
  const source = [
    `import type { BundledThemeInfo } from './types.ts'`,
    '',
    `export const themeNames = [`,
    ...entries.map((entry) => `  '${entry.id}',`),
    `] as const`,
    '',
    `export type BundledThemeName = (typeof themeNames)[number]`,
    '',
    `export const bundledThemesInfo: readonly BundledThemeInfo<BundledThemeName>[] = ${JSON.stringify(entries, null, 2)}`,
    '',
  ].join('\n')

  writeFileSync(outPath, source, 'utf8')
}

function generateNoticeFile(
  tmThemesPkgDir: string,
  allowedNames: ReadonlySet<string>,
  outPath: string,
): void {
  const rawNotice = readFileSync(join(tmThemesPkgDir, 'NOTICE'), 'utf8')
  const parts = rawNotice.split(`\n${NOTICE_SEPARATOR}\n`)
  const header = parts[0].replaceAll('tm-themes', 'lezer-themes')

  const keptSections = parts.slice(1).filter((section) => {
    const firstLine = section.split('\n', 1)[0] ?? ''
    if (!firstLine.startsWith('Files:')) {
      return false
    }
    const files = firstLine
      .slice('Files:'.length)
      .split(',')
      .map((item) => item.trim().replace(/\.json$/, ''))
      .filter(Boolean)
    return files.length > 0 && files.every((name) => allowedNames.has(name))
  })

  const filteredNotice = [header, ...keptSections].join(`\n${NOTICE_SEPARATOR}\n`)
  writeFileSync(outPath, filteredNotice, 'utf8')
}

function updatePackageJsonExports(entries: readonly ThemeMetaEntry[], pkgJsonPath: string): void {
  const pkgJson = JSON.parse(readFileSync(pkgJsonPath, 'utf8')) as {
    exports?: Record<string, string>
    publishConfig?: {
      access?: string
      exports?: Record<string, { types: string; default: string }>
    }
    [key: string]: unknown
  }

  const devSubpaths: Array<[string, string]> = [
    ['./textmate', './src/textmate.ts'],
    ...entries.map((entry): [string, string] => [`./${entry.id}`, `./src/themes/${entry.id}.ts`]),
  ]
  devSubpaths.sort(([a], [b]) => a.localeCompare(b))
  pkgJson.exports = Object.fromEntries([['.', './src/index.ts'], ...devSubpaths])

  const publishSubpaths: Array<[string, { types: string; default: string }]> = [
    ['./textmate', { types: './dist/textmate.d.mts', default: './dist/textmate.mjs' }],
    ...entries.map((entry): [string, { types: string; default: string }] => [
      `./${entry.id}`,
      { types: `./dist/themes/${entry.id}.d.mts`, default: `./dist/themes/${entry.id}.mjs` },
    ]),
  ]
  publishSubpaths.sort(([a], [b]) => a.localeCompare(b))
  pkgJson.publishConfig = {
    access: 'public',
    exports: Object.fromEntries([
      ['.', { types: './dist/index.d.mts', default: './dist/index.mjs' }],
      ...publishSubpaths,
    ]),
  }

  writeFileSync(pkgJsonPath, `${JSON.stringify(pkgJson, null, 2)}\n`, 'utf8')
}

function main(): void {
  const pkgDir = resolve(import.meta.dirname, '..')
  const tmThemesPkgDir = dirname(fileURLToPath(import.meta.resolve('tm-themes')))

  const selected = selectThemes(allTmThemes)
  const entries = generateThemeModules(selected, tmThemesPkgDir, join(pkgDir, 'src', 'themes'))
  generateThemesMetaFile(entries, join(pkgDir, 'src', 'themes.gen.ts'))
  generateNoticeFile(
    tmThemesPkgDir,
    new Set(selected.map((item) => item.name)),
    join(pkgDir, 'NOTICE'),
  )
  updatePackageJsonExports(entries, join(pkgDir, 'package.json'))

  console.log(`Generated ${entries.length} themes in packages/lezer-themes`)
}

main()
