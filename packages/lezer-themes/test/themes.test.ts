import { readFileSync } from 'node:fs'

import { parser as jsParser } from '@lezer-grammars/javascript'
import { highlightTree, tagHighlighter } from '@lezer/highlight'
import { describe, expect, it } from 'vitest'

import { bundledThemesInfo, themeNames } from '../src/index.ts'
import { theme as githubDark } from '../src/themes/github-dark.ts'

describe('lezer-themes', () => {
  it('lists every theme in NOTICE', () => {
    expect(themeNames).toHaveLength(64)
    expect(bundledThemesInfo).toHaveLength(64)

    const notice = readFileSync(new URL('../NOTICE', import.meta.url), 'utf8')
    for (const name of themeNames) {
      expect(notice, `NOTICE missing ${name}.json`).toContain(`${name}.json`)
    }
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
