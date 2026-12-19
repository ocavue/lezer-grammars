import { tags as t } from '@lezer/highlight'

import type { LezerTheme } from '../types.ts'

const fg = '#f8f8f2'
const bg = '#272822'
const gray = '#88846f'
const pink = '#f92672'
const cyan = '#66d9ef'
const orange = '#fd971f'
const purple = '#ae81ff'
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
      tag: [
        t.definitionKeyword,
        t.function(t.operator),
        t.function(t.punctuation),
        t.special(t.propertyName),
        t.standard(t.typeName),
        t.annotation,
      ],
      color: cyan,
      fontStyle: 'italic',
    },
    {
      tag: [t.self, t.standard(t.variableName), t.special(t.variableName), t.monospace],
      color: orange,
    },
    { tag: [t.null, t.atom, t.escape, t.number, t.bool], color: purple },
    { tag: [t.string, t.regexp, t.url, t.link, t.list, t.changed], color: yellow },
    { tag: [t.color, t.standard(t.function(t.variableName)), t.emphasis, t.strong], color: cyan },
    { tag: t.definition(t.variableName), color: orange, fontStyle: 'italic' },
    {
      tag: [
        t.local(t.definition(t.variableName)),
        t.constant(t.definition(t.variableName)),
        t.special(t.definition(t.propertyName)),
      ],
      color: fg,
    },
    {
      tag: [
        t.function(t.variableName),
        t.function(t.definition(t.variableName)),
        t.function(t.propertyName),
        t.attributeName,
        t.constant(t.className),
        t.macroName,
        t.heading,
        t.inserted,
      ],
      color: green,
    },
    { tag: [t.typeName, t.className, t.namespace], color: green, textDecoration: 'underline' },
    { tag: t.strikethrough, textDecoration: 'line-through' },
    { tag: t.invalid, color: red },
  ],
}
