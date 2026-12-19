import { readFileSync } from 'node:fs'

import { parser as jsParser } from '@lezer-grammars/javascript'
import { highlightTree, tagHighlighter, tags as t, type Tag } from '@lezer/highlight'
import { describe, expect, it } from 'vitest'

import { themeNames, type LezerTheme, type LezerThemeRule } from '../src/index.ts'
import { theme as githubDark } from '../src/themes/github-dark.ts'

const COLOR_PATTERN = /^#[0-9a-f]{6}(?:[0-9a-f]{2})?$/

const REQUIRED_TAGS: Record<string, Tag> = {
  comment: t.comment,
  string: t.string,
  number: t.number,
  keyword: t.keyword,
  typeName: t.typeName,
  'function(variableName)': t.function(t.variableName),
  tagName: t.tagName,
}

const PLAIN_REQUIRED_TAGS: Record<string, readonly string[] | undefined> = {
  'min-dark': ['typeName', 'function(variableName)'],
  poimandres: ['keyword'],
}

const themes: LezerTheme[] = await Promise.all(
  themeNames.map(async (name) => {
    const mod = (await import(`../src/themes/${name}.ts`)) as { theme: LezerTheme }
    return mod.theme
  }),
)

function getRelativeLuminance(color: string): number {
  const [r, g, b] = [1, 3, 5].map((start) => {
    const value = Number.parseInt(color.slice(start, start + 2), 16) / 255
    return value <= 0.039_28 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function findRule(theme: LezerTheme, tag: Tag): LezerThemeRule | undefined {
  const highlighter = tagHighlighter(
    theme.rules.map((rule, index) => ({ tag: rule.tag, class: String(index) })),
  )
  const index = highlighter.style([tag])
  return index === null ? undefined : theme.rules[Number(index)]
}

function findColor(theme: LezerTheme, tag: Tag): string {
  return findRule(theme, tag)?.color ?? theme.fg
}

describe('lezer-themes', () => {
  it('lists every theme in NOTICE', () => {
    const notice = readFileSync(new URL('../NOTICE', import.meta.url), 'utf8')
    for (const name of themeNames) {
      expect(notice, `NOTICE missing ${name}.json`).toContain(`${name}.json`)
    }
  })

  describe.each(themes)('$name', (theme) => {
    it('has a type that matches its background', () => {
      const isDark = getRelativeLuminance(theme.bg) < getRelativeLuminance(theme.fg)
      expect(theme.type).toBe(isDark ? 'dark' : 'light')
    })

    it('writes every color as lowercase hex', () => {
      const colors = [theme.fg, theme.bg, ...theme.rules.flatMap((rule) => rule.color ?? [])]
      for (const color of colors) {
        expect(color).toMatch(COLOR_PATTERN)
      }
    })

    it('gives every rule a style', () => {
      for (const rule of theme.rules) {
        const { tag: _tag, ...style } = rule
        expect(Object.keys(style)).not.toHaveLength(0)
      }
    })

    it('lists every tag in one rule only', () => {
      const tags = theme.rules.flatMap((rule) => rule.tag)
      const duplicates = tags.filter((tag, index) => tags.indexOf(tag) !== index)
      expect(duplicates.map(String)).toEqual([])
    })

    it('styles the required tags', () => {
      const plain = Object.entries(REQUIRED_TAGS)
        .filter(([, tag]) => {
          const { color, fontStyle, fontWeight, textDecoration } = findRule(theme, tag) ?? {}
          return (color ?? theme.fg) === theme.fg && !fontStyle && !fontWeight && !textDecoration
        })
        .map(([name]) => name)
      expect(plain).toEqual(PLAIN_REQUIRED_TAGS[theme.name] ?? [])
    })

    it('styles emphasis, strong, and strikethrough text', () => {
      expect(findRule(theme, t.emphasis)?.fontStyle).toBe('italic')
      expect(findRule(theme, t.strong)?.fontWeight).toBe('bold')
      expect(findRule(theme, t.strikethrough)?.textDecoration).toBe('line-through')
    })

    it('uses different colors for comments, strings, and keywords', () => {
      const colors = [t.comment, t.string, t.keyword].map((tag) => findColor(theme, tag))
      expect(new Set(colors).size).toBe(3)
    })
  })

  it('highlights JavaScript code using @lezer/highlight', () => {
    const highlighter = tagHighlighter(
      githubDark.rules.map((rule) => ({ tag: rule.tag, class: rule.color ?? githubDark.fg })),
    )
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
