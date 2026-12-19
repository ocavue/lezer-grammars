import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

import type { BundledThemeInfo, LezerTheme } from '../src/types.ts'

async function loadThemes(themesDir: string): Promise<BundledThemeInfo[]> {
  const files = readdirSync(themesDir)
    .filter((file) => file.endsWith('.ts'))
    .toSorted()
  const entries: BundledThemeInfo[] = []
  for (const file of files) {
    const id = file.slice(0, -'.ts'.length)
    const mod = (await import(pathToFileURL(join(themesDir, file)).href)) as { theme: LezerTheme }
    if (mod.theme.name !== id) {
      throw new Error(`Theme in ${file} is named "${mod.theme.name}". Expected "${id}".`)
    }
    entries.push({ id, displayName: mod.theme.displayName, type: mod.theme.type })
  }
  return entries
}

function generateThemesMetaFile(entries: readonly BundledThemeInfo[], outPath: string): void {
  const source = [
    `import type { BundledThemeInfo } from './types.ts'`,
    '',
    `export const themeNames = [`,
    ...entries.map((entry) => `  ${JSON.stringify(entry.id)},`),
    `] as const`,
    '',
    `export type BundledThemeName = (typeof themeNames)[number]`,
    '',
    `export const bundledThemesInfo: readonly BundledThemeInfo<BundledThemeName>[] = [`,
    ...entries.map((entry) => {
      return `  { id: ${JSON.stringify(entry.id)}, displayName: ${JSON.stringify(entry.displayName)}, type: ${JSON.stringify(entry.type)} },`
    }),
    `]`,
    '',
  ].join('\n')

  writeFileSync(outPath, source, 'utf8')
}

function updatePackageJsonExports(entries: readonly BundledThemeInfo[], pkgJsonPath: string): void {
  const pkgJson = JSON.parse(readFileSync(pkgJsonPath, 'utf8')) as {
    exports?: Record<string, string>
    publishConfig?: {
      access?: string
      exports?: Record<string, string>
    }
    [key: string]: unknown
  }

  const devSubpaths = entries.map((entry): [string, string] => [
    `./${entry.id}`,
    `./src/themes/${entry.id}.ts`,
  ])
  pkgJson.exports = Object.fromEntries([['.', './src/index.ts'], ...devSubpaths])

  const publishSubpaths = entries.map((entry): [string, string] => [
    `./${entry.id}`,
    `./dist/themes/${entry.id}.js`,
  ])
  pkgJson.publishConfig = {
    access: 'public',
    exports: Object.fromEntries([['.', './dist/index.js'], ...publishSubpaths]),
  }

  writeFileSync(pkgJsonPath, `${JSON.stringify(pkgJson, null, 2)}\n`, 'utf8')
}

async function main(): Promise<void> {
  const pkgDir = resolve(import.meta.dirname, '..')
  const entries = await loadThemes(join(pkgDir, 'src', 'themes'))
  generateThemesMetaFile(entries, join(pkgDir, 'src', 'themes.gen.ts'))
  updatePackageJsonExports(entries, join(pkgDir, 'package.json'))
  console.log(`Found ${entries.length} themes in packages/lezer-themes`)
}

await main()
