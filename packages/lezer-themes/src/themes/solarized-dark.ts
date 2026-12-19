import { tags as t } from '@lezer/highlight'

import type { LezerTheme } from '../types.ts'

const fg = '#839496'
const bg = '#002b36'
const base01 = '#586e75'
const green = '#859900'
const base1 = '#93a1a1'
const blue = '#268bd2'
const yellow = '#b58900'
const cyan = '#2aa198'
const red = '#dc322f'
const orange = '#cb4b16'
const magenta = '#d33682'

export const theme: LezerTheme = {
  name: 'solarized-dark',
  displayName: 'Solarized Dark',
  type: 'dark',
  fg,
  bg,
  rules: [
    { tag: t.comment, color: base01, fontStyle: 'italic' },
    { tag: [t.keyword, t.operator, t.standard(t.typeName), t.quote, t.inserted], color: green },
    {
      tag: [
        t.definitionKeyword,
        t.modifier,
        t.function(t.operator),
        t.function(t.punctuation),
        t.annotation,
      ],
      color: base1,
      fontWeight: 'bold',
    },
    {
      tag: [
        t.self,
        t.variableName,
        t.function(t.definition(t.variableName)),
        t.propertyName,
        t.macroName,
        t.labelName,
        t.tagName,
      ],
      color: blue,
    },
    { tag: [t.null, t.atom, t.bool, t.meta, t.list], color: yellow },
    { tag: [t.derefOperator, t.definition(t.variableName)], color: fg },
    { tag: t.angleBracket, color: base01 },
    { tag: [t.string, t.link, t.monospace], color: cyan },
    { tag: [t.regexp, t.deleted, t.invalid], color: red },
    { tag: [t.escape, t.color, t.typeName, t.className, t.namespace, t.changed], color: orange },
    { tag: t.number, color: magenta },
    { tag: [t.attributeName, t.constant(t.className)], color: base1 },
    { tag: t.heading, color: blue, fontWeight: 'bold' },
    { tag: t.emphasis, color: magenta, fontStyle: 'italic' },
    { tag: t.strong, color: magenta, fontWeight: 'bold' },
    { tag: t.strikethrough, textDecoration: 'line-through' },
  ],
}
