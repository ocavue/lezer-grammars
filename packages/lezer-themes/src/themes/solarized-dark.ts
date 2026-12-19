import { tags as t } from '@lezer/highlight'

import type { LezerTheme } from '../types.ts'

const fg = '#839496'
const bg = '#002b36'
const lightCyan = '#586e75'
const yellow = '#859900'
const gray = '#93a1a1'
const blue = '#268bd2'
const lightYellow = '#b58900'
const cyan = '#2aa198'
const red = '#dc322f'
const orange = '#cb4b16'
const pink = '#d33682'

export const theme: LezerTheme = {
  name: 'solarized-dark',
  displayName: 'Solarized Dark',
  type: 'dark',
  fg,
  bg,
  rules: [
    { tag: t.comment, color: lightCyan, fontStyle: 'italic' },
    {
      tag: [
        t.keyword,
        t.operator,
        t.special(t.propertyName),
        t.standard(t.typeName),
        t.quote,
        t.inserted,
      ],
      color: yellow,
    },
    {
      tag: [
        t.definitionKeyword,
        t.modifier,
        t.function(t.operator),
        t.function(t.punctuation),
        t.annotation,
      ],
      color: gray,
      fontWeight: 'bold',
    },
    {
      tag: [t.self, t.variableName, t.propertyName, t.macroName, t.labelName, t.tagName],
      color: blue,
    },
    { tag: [t.null, t.atom, t.bool, t.meta, t.list], color: lightYellow },
    { tag: t.angleBracket, color: lightCyan },
    { tag: [t.string, t.url, t.link, t.monospace], color: cyan },
    { tag: t.docString, color: cyan, fontStyle: 'italic' },
    { tag: [t.regexp, t.deleted, t.invalid], color: red },
    { tag: [t.escape, t.color, t.typeName, t.className, t.namespace, t.changed], color: orange },
    { tag: t.number, color: pink },
    { tag: [t.attributeName, t.constant(t.className)], color: gray },
    { tag: t.heading, color: blue, fontWeight: 'bold' },
    { tag: t.emphasis, color: pink, fontStyle: 'italic' },
    { tag: t.strong, color: pink, fontWeight: 'bold' },
    { tag: t.strikethrough, textDecoration: 'line-through' },
  ],
}
