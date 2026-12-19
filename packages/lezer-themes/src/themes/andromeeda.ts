import { tags as t } from '@lezer/highlight'

import type { LezerTheme } from '../types.ts'

const fg = '#d5ced9'
const gray = '#a0a1a7cc'
const purple = '#c74ded'
const red = '#ee5d43'
const cyan = '#00e8c6'
const pink = '#f92672'
const green = '#96e072'
const blue = '#7cb7ff'
const orange = '#f39c12'
const yellow = '#ffe66d'
const darkPink = '#ff00aa'

export const theme: LezerTheme = {
  name: 'andromeeda',
  displayName: 'Andromeeda',
  type: 'dark',
  fg,
  bg: '#23262e',
  rules: [
    { tag: t.comment, color: gray },
    {
      tag: [
        t.keyword,
        t.function(t.operator),
        t.function(t.punctuation),
        t.url,
        t.standard(t.typeName),
        t.annotation,
        t.processingInstruction,
      ],
      color: purple,
    },
    {
      tag: [t.operatorKeyword, t.null, t.atom, t.operator, t.literal, t.link, t.deleted],
      color: red,
    },
    { tag: [t.self, t.variableName, t.propertyName], color: cyan },
    { tag: t.derefOperator, color: fg },
    { tag: [t.special(t.brace), t.labelName, t.tagName], color: pink },
    { tag: [t.string, t.monospace, t.inserted], color: green },
    { tag: [t.regexp, t.changed], color: blue },
    { tag: t.number, color: orange },
    {
      tag: [
        t.function(t.variableName),
        t.function(t.propertyName),
        t.attributeName,
        t.typeName,
        t.className,
        t.namespace,
        t.macroName,
        t.list,
      ],
      color: yellow,
    },
    { tag: t.heading, color: darkPink },
    { tag: t.emphasis, color: purple, fontStyle: 'italic' },
    { tag: t.strong, color: orange, fontWeight: 'bold' },
    { tag: t.strikethrough, textDecoration: 'line-through' },
  ],
}
