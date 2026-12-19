import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { parser as jsParser } from '@lezer-grammars/javascript'
import { highlightTree, tagHighlighter, tags, type Tag } from '@lezer/highlight'
import { themes as allTmThemes } from 'tm-themes'
import { describe, expect, it } from 'vitest'

import { bundledThemesInfo, themeNames, type LezerTagName, type LezerTheme } from '../src/index.ts'
import { TAG_MAPPING_SPECS } from '../src/tag-map.ts'
import { fromTextMateTheme } from '../src/textmate.ts'
import { theme as githubDark } from '../src/themes/github-dark.ts'
import type { RawTextMateTheme } from '../src/types.ts'

const tmThemesDir = dirname(fileURLToPath(import.meta.resolve('tm-themes')))
const parentsByTag = new Map(TAG_MAPPING_SPECS.map((spec) => [spec.tag, spec.parents]))

function getEffectiveStyle(theme: LezerTheme, tag: LezerTagName) {
  const direct = theme.styles[tag]
  if (direct) {
    return direct
  }
  for (const parent of parentsByTag.get(tag) ?? []) {
    const parentStyle = theme.styles[parent]
    if (parentStyle) {
      return parentStyle
    }
  }
  return undefined
}

const CORE_TAGS: readonly LezerTagName[] = ['comment', 'string']

describe('generated lezer-themes', () => {
  it('includes all 64 permissive themes and excludes GPL-3.0 aurora-x', () => {
    expect(themeNames).toHaveLength(64)
    expect(bundledThemesInfo).toHaveLength(64)
    expect(themeNames).not.toContain('aurora-x')

    const notice = readFileSync(new URL('../NOTICE', import.meta.url), 'utf8')
    expect(notice).not.toContain('aurora-x.json')
    for (const name of themeNames) {
      expect(notice, `NOTICE missing ${name}.json`).toContain(`${name}.json`)
    }
  })

  it('matches fromTextMateTheme runtime output and keeps total bundle size compact', async () => {
    const metaByName = new Map(allTmThemes.map((item) => [item.name, item]))
    let totalSerializedBytes = 0

    for (const name of themeNames) {
      const mod = (await import(`../src/themes/${name}.ts`)) as {
        theme: LezerTheme
      }
      expect(mod.theme.name).toBe(name)
      expect(mod.theme.fg).toBeTruthy()
      expect(mod.theme.bg).toBeTruthy()
      expect(['light', 'dark']).toContain(mod.theme.type)

      const meta = metaByName.get(name)!
      const rawTheme = JSON.parse(
        readFileSync(join(tmThemesDir, 'themes', `${name}.json`), 'utf8'),
      ) as RawTextMateTheme
      const recomputed = fromTextMateTheme({
        ...rawTheme,
        name,
        displayName: rawTheme.displayName ?? meta.displayName,
        type: rawTheme.type ?? meta.type,
      })
      expect(mod.theme).toEqual(recomputed)

      expect(Object.keys(mod.theme.styles).length, `${name} has too few styles`).toBeGreaterThan(10)
      for (const tag of CORE_TAGS) {
        expect(getEffectiveStyle(mod.theme, tag), `${name} missing core tag ${tag}`).toBeDefined()
      }

      totalSerializedBytes += JSON.stringify(mod.theme).length
    }

    expect(totalSerializedBytes).toBeLessThan(120 * 1024)
  })

  it('highlights JavaScript code using @lezer/highlight', () => {
    const tagLookup: Partial<Record<LezerTagName, Tag>> = {
      comment: tags.comment,
      keyword: tags.keyword,
      string: tags.string,
      literal: tags.literal,
      number: tags.number,
      operator: tags.operator,
      'function(variableName)': tags.function(tags.variableName),
      'definition(variableName)': tags.definition(tags.variableName),
    }

    const specs: Array<{ tag: Tag; class: string }> = []
    for (const [name, style] of Object.entries(githubDark.styles)) {
      const tag = tagLookup[name as LezerTagName]
      if (tag && style?.color) {
        specs.push({ tag, class: style.color })
      }
    }

    const highlighter = tagHighlighter(specs)
    const code = 'const msg = "hi" // note'
    const tree = jsParser.parse(code)
    const spans: Array<{ text: string; color: string }> = []
    highlightTree(tree, highlighter, (from, to, color) => {
      spans.push({ text: code.slice(from, to), color })
    })

    expect(spans).toContainEqual({ text: 'const', color: '#f97583' })
    expect(spans).toContainEqual({ text: '"hi"', color: '#9ecbff' })
    expect(spans).toContainEqual({ text: '// note', color: '#6a737d' })
  })
})
