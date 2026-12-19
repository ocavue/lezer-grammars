import { tags as t } from '@lezer/highlight'

import type { LezerTheme } from '../types.ts'

const fg = '#657b83'
const bg = '#fdf6e3'
const gray = '#93a1a1'
const yellow = '#859900'
const cyan = '#586e75'
const blue = '#268bd2'
const lightYellow = '#b58900'
const darkCyan = '#2aa198'
const red = '#dc322f'
const orange = '#cb4b16'
const pink = '#d33682'

export const theme: LezerTheme = {
  name: 'solarized-light',
  displayName: 'Solarized Light',
  type: 'light',
  fg,
  bg,
  rules: [
    { tag: t.comment, color: gray, fontStyle: 'italic' },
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
      color: cyan,
      fontWeight: 'bold',
    },
    {
      tag: [t.self, t.variableName, t.propertyName, t.macroName, t.labelName, t.tagName],
      color: blue,
    },
    { tag: [t.null, t.atom, t.bool, t.meta, t.list], color: lightYellow },
    { tag: [t.angleBracket, t.attributeName, t.constant(t.className)], color: gray },
    { tag: [t.string, t.url, t.link, t.monospace], color: darkCyan },
    { tag: t.docString, color: darkCyan, fontStyle: 'italic' },
    { tag: [t.regexp, t.deleted, t.invalid], color: red },
    { tag: [t.escape, t.color, t.typeName, t.className, t.namespace, t.changed], color: orange },
    { tag: t.number, color: pink },
    { tag: t.heading, color: blue, fontWeight: 'bold' },
    { tag: t.emphasis, color: pink, fontStyle: 'italic' },
    { tag: t.strong, color: pink, fontWeight: 'bold' },
    { tag: t.strikethrough, textDecoration: 'line-through' },
  ],
}
