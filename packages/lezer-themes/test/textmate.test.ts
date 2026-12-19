import { tags as t, type Tag } from '@lezer/highlight'
import { describe, expect, it } from 'vitest'

import { fromTextMateTheme } from '../scripts/textmate.ts'
import type { LezerTheme, LezerThemeRule } from '../src/types.ts'

function findStyle(theme: LezerTheme, tag: Tag): Omit<LezerThemeRule, 'tag'> | undefined {
  const rule = theme.rules.find((item) => {
    return [item.tag].flat().includes(tag)
  })
  if (!rule) {
    return undefined
  }
  const { tag: _tag, ...style } = rule
  return style
}

describe('fromTextMateTheme', () => {
  it('resolves deeper TextMate scopes and later declarations over earlier ones', () => {
    const theme = fromTextMateTheme({
      name: 'precedence-test',
      type: 'dark',
      colors: {
        'editor.foreground': '#cccccc',
        'editor.background': '#111111',
      },
      tokenColors: [
        { scope: 'keyword', settings: { foreground: '#ff0000' } },
        { scope: 'keyword.declaration', settings: { foreground: '#00ff00' } },
        { scope: 'keyword.declaration', settings: { foreground: '#0000ff' } },
      ],
    })

    expect(findStyle(theme, t.keyword)).toEqual({ color: '#ff0000' })
    expect(findStyle(theme, t.definitionKeyword)).toEqual({ color: '#0000ff' })
  })

  it('handles comma-separated strings, arrays, exclusions, and contextual selectors', () => {
    const theme = fromTextMateTheme({
      name: 'selectors-test',
      type: 'light',
      colors: {
        'editor.foreground': '#222222',
        'editor.background': '#ffffff',
      },
      tokenColors: [
        { scope: 'comment, string', settings: { foreground: '#112233' } },
        {
          scope: ['constant.numeric', 'source.python keyword'],
          settings: { foreground: '#445566' },
        },
        { scope: 'keyword - keyword.control', settings: { foreground: '#778899' } },
      ],
    })

    expect(findStyle(theme, t.comment)).toEqual({ color: '#112233' })
    expect(findStyle(theme, t.string)).toEqual({ color: '#112233' })
    expect(findStyle(theme, t.number)).toEqual({ color: '#445566' })
    expect(findStyle(theme, t.keyword)).toBeUndefined()
  })

  it('parses combined fontStyle flags and explicit resets', () => {
    const theme = fromTextMateTheme({
      name: 'font-style-test',
      type: 'dark',
      colors: {
        'editor.foreground': '#eeeeee',
        'editor.background': '#000000',
      },
      tokenColors: [
        { scope: 'keyword', settings: { foreground: '#ff7b72', fontStyle: ' italic bold ' } },
        { scope: 'storage.modifier', settings: { fontStyle: '' } },
        { scope: 'markup.strikethrough', settings: { fontStyle: 'underline strikethrough' } },
      ],
    })

    expect(findStyle(theme, t.keyword)).toEqual({
      color: '#ff7b72',
      fontStyle: 'italic',
      fontWeight: 'bold',
    })
    expect(findStyle(theme, t.modifier)).toEqual({ color: '#ff7b72' })
    expect(findStyle(theme, t.strikethrough)).toEqual({ textDecoration: 'line-through' })
  })

  it('applies three-level fg/bg fallback matching Shiki normalizeTheme', () => {
    const globalFallback = fromTextMateTheme({
      name: 'global-fallback',
      type: 'dark',
      colors: { 'editor.background': '#1f1f1f' },
      tokenColors: [{ settings: { foreground: '#b392f0' } }],
    })
    expect(globalFallback.fg).toBe('#b392f0')
    expect(globalFallback.bg).toBe('#1f1f1f')

    const defaultDark = fromTextMateTheme({
      name: 'default-dark',
      type: 'dark',
    })
    expect(defaultDark.fg).toBe('#bbbbbb')
    expect(defaultDark.bg).toBe('#1e1e1e')

    const defaultLight = fromTextMateTheme({
      name: 'default-light',
      type: 'light',
    })
    expect(defaultLight.fg).toBe('#333333')
    expect(defaultLight.bg).toBe('#fffffe')
  })

  it('preserves alpha hex and non-hex colors while ignoring token background', () => {
    const theme = fromTextMateTheme({
      name: 'color-edge-cases',
      type: 'light',
      colors: {
        'editor.foreground': '#333333',
        'editor.background': '#ffffff',
      },
      tokenColors: [
        { scope: 'comment', settings: { foreground: '#5c6166aa', background: '#00000010' } },
        { scope: 'string', settings: { foreground: 'inherit' } },
      ],
    })

    expect(findStyle(theme, t.comment)).toEqual({ color: '#5c6166aa' })
    expect(findStyle(theme, t.string)).toEqual({ color: 'inherit' })
  })

  it('prunes child tags that inherit the exact same style from their parent', () => {
    const theme = fromTextMateTheme({
      name: 'prune-test',
      type: 'dark',
      colors: {
        'editor.foreground': '#cccccc',
        'editor.background': '#111111',
      },
      tokenColors: [
        { scope: 'keyword', settings: { foreground: '#ff7b72' } },
        { scope: 'storage.modifier', settings: { foreground: '#d2a8ff' } },
      ],
    })

    expect(findStyle(theme, t.keyword)).toEqual({ color: '#ff7b72' })
    expect(findStyle(theme, t.definitionKeyword)).toBeUndefined()
    expect(findStyle(theme, t.moduleKeyword)).toBeUndefined()
    expect(findStyle(theme, t.modifier)).toEqual({ color: '#d2a8ff' })
  })
})
