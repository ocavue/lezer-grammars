import { tags as t } from '@lezer/highlight'

import type { LezerTheme } from '../types.ts'

const fg = '#f8f8f2'
const bg = '#272822'
const gray = '#88846f'
const pink = '#f92672'
const orange = '#fd971f'
const purple = '#ae81ff'
const cyan = '#66d9ef'
const yellow = '#e6db74'
const green = '#a6e22e'
const red = '#f44747'

export const theme: LezerTheme = {
  name: 'monokai',
  displayName: 'Monokai',
  type: 'dark',
  fg,
  bg,
  rules: [
    { tag: t.comment, color: gray },
    {
      tag: [
        t.keyword,
        t.operator,
        t.special(t.brace),
        t.labelName,
        t.tagName,
        t.processingInstruction,
        t.quote,
        t.deleted,
      ],
      color: pink,
    },
    {
      tag: [t.self, t.standard(t.variableName), t.special(t.variableName), t.monospace],
      color: orange,
    },
    { tag: [t.null, t.atom, t.escape, t.number, t.bool, t.link], color: purple },
    { tag: t.derefOperator, color: fg },
    {
      tag: [
        t.function(t.operator),
        t.function(t.punctuation),
        t.standard(t.typeName),
        t.annotation,
      ],
      color: cyan,
      fontStyle: 'italic',
    },
    { tag: [t.string, t.regexp, t.url, t.list, t.changed], color: yellow },
    { tag: [t.color, t.standard(t.function(t.variableName)), t.emphasis], color: cyan },
    {
      tag: [
        t.function(t.variableName),
        t.function(t.propertyName),
        t.attributeName,
        t.constant(t.className),
        t.macroName,
        t.inserted,
      ],
      color: green,
    },
    { tag: [t.typeName, t.className, t.namespace], color: green, textDecoration: 'underline' },
    { tag: t.heading, color: green, fontWeight: 'bold' },
    { tag: t.strong, color: cyan, fontWeight: 'bold' },
    { tag: t.strikethrough, textDecoration: 'line-through' },
    { tag: t.invalid, color: red },
  ],
}
