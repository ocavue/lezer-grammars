import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { themes as allTmThemes } from 'tm-themes'

import { fromTextMateTheme } from '../src/textmate.ts'
import type { LezerTheme, RawTextMateTheme } from '../src/types.ts'

const ALLOWED_LICENSES = new Set(['MIT', 'Apache-2.0'])

const scriptDir = import.meta.dirname
const pkgDir = resolve(scriptDir, '..')
const tmThemesPkgDir = dirname(fileURLToPath(import.meta.resolve('tm-themes')))
const themesOutDir = join(pkgDir, 'src', 'themes')

const included = allTmThemes
  .filter((info) => {
    if (info.license && ALLOWED_LICENSES.has(info.license)) {
      return true
    }
    console.log(`Skipping ${info.name} (license: ${info.license ?? 'unknown'})`)
    return false
  })
  .toSorted((a, b) => a.name.localeCompare(b.name))

rmSync(themesOutDir, { recursive: true, force: true })
mkdirSync(themesOutDir, { recursive: true })

function formatThemeModule(theme: LezerTheme): string {
  return [
    `import type { LezerTheme } from '../types.ts'`,
    '',
    `export const theme: LezerTheme = ${JSON.stringify(theme, null, 2)}`,
    '',
  ].join('\n')
}

const infoEntries: Array<{ id: string; displayName: string; type: 'light' | 'dark' }> = []

for (const meta of included) {
  const rawPath = join(tmThemesPkgDir, 'themes', `${meta.name}.json`)
  const rawTheme = JSON.parse(readFileSync(rawPath, 'utf8')) as RawTextMateTheme
  const theme = fromTextMateTheme({
    ...rawTheme,
    name: meta.name,
    displayName: rawTheme.displayName ?? meta.displayName,
    type: rawTheme.type ?? meta.type,
  })
  writeFileSync(join(themesOutDir, `${meta.name}.ts`), formatThemeModule(theme), 'utf8')
  infoEntries.push({
    id: theme.name,
    displayName: theme.displayName ?? meta.displayName,
    type: theme.type,
  })
}

const indexSource = [
  `import type { BundledThemeInfo } from './types.ts'`,
  '',
  `export { FontStyle } from './types.ts'`,
  `export type {`,
  `  BundledThemeInfo,`,
  `  FontStyleValue,`,
  `  LezerTagName,`,
  `  LezerTheme,`,
  `  LezerTokenStyle,`,
  `  RawTextMateTheme,`,
  `  RawTextMateTokenColor,`,
  `  RawTextMateTokenSetting,`,
  `} from './types.ts'`,
  '',
  `export const themeNames = [`,
  ...infoEntries.map((entry) => `  '${entry.id}',`),
  `] as const`,
  '',
  `export type BundledThemeName = (typeof themeNames)[number]`,
  '',
  `export const bundledThemesInfo: readonly BundledThemeInfo<BundledThemeName>[] = ${JSON.stringify(infoEntries, null, 2)}`,
  '',
].join('\n')

writeFileSync(join(pkgDir, 'src', 'index.ts'), indexSource, 'utf8')

const noticeSeparator =
  '========================================================================================================='
const rawNotice = readFileSync(join(tmThemesPkgDir, 'NOTICE'), 'utf8')
const noticeParts = rawNotice.split(`\n${noticeSeparator}\n`)
const noticeHeader = noticeParts[0].replaceAll('tm-themes', 'lezer-themes')
const allowedNames = new Set(included.map((item) => item.name))
const keptSections = noticeParts.slice(1).filter((section) => {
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
const filteredNotice = [noticeHeader, ...keptSections].join(`\n${noticeSeparator}\n`)
writeFileSync(join(pkgDir, 'NOTICE'), filteredNotice, 'utf8')

const pkgJsonPath = join(pkgDir, 'package.json')
const pkgJson = JSON.parse(readFileSync(pkgJsonPath, 'utf8')) as {
  exports: Record<string, string>
  [key: string]: unknown
}
const exportEntries: Array<[string, string]> = [
  ['./textmate', './dist/textmate.js'],
  ...infoEntries.map((entry): [string, string] => [
    `./${entry.id}`,
    `./dist/themes/${entry.id}.js`,
  ]),
]
exportEntries.sort(([a], [b]) => a.localeCompare(b))

pkgJson.exports = Object.fromEntries([['.', './dist/index.js'], ...exportEntries])
writeFileSync(pkgJsonPath, `${JSON.stringify(pkgJson, null, 2)}\n`, 'utf8')

console.log(`Generated ${infoEntries.length} themes in packages/lezer-themes`)
