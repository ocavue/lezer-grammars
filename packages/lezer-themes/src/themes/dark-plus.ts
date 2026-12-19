import { tags as t } from '@lezer/highlight'

import type { LezerTheme } from '../types.ts'

const fg = '#d4d4d4'
const bg = '#1e1e1e'
const darkGreen = '#6a9955'
const blue = '#569cd6'
const pink = '#c586c0'
const green = '#b5cea8'
const gray = '#808080'
const orange = '#ce9178'
const red = '#d16969'
const lightOrange = '#d7ba7d'
const lighterBlue = '#9cdcfe'
const lightBlue = '#4fc1ff'
const yellow = '#dcdcaa'
const cyan = '#4ec9b0'
const lightGray = '#c8c8c8'
const lightRed = '#f44747'

export const theme: LezerTheme = {
  name: 'dark-plus',
  displayName: 'Dark Plus',
  type: 'dark',
  fg,
  bg,
  rules: [
    { tag: t.comment, color: darkGreen },
    {
      tag: [
        t.keyword,
        t.function(t.operator),
        t.special(t.brace),
        t.function(t.punctuation),
        t.bool,
        t.special(t.variableName),
        t.tagName,
        t.meta,
        t.changed,
      ],
      color: blue,
    },
    { tag: [t.controlKeyword, t.moduleKeyword], color: pink },
    { tag: t.operatorKeyword, color: fg },
    { tag: [t.unit, t.number, t.inserted], color: green },
    { tag: t.angleBracket, color: gray },
    { tag: [t.string, t.color, t.monospace, t.deleted], color: orange },
    { tag: t.regexp, color: red },
    { tag: t.escape, color: lightOrange },
    { tag: [t.url, t.link], color: orange, textDecoration: 'underline' },
    { tag: [t.variableName, t.propertyName, t.constant(t.className)], color: lighterBlue },
    { tag: t.constant(t.variableName), color: lightBlue },
    { tag: [t.function(t.variableName), t.function(t.propertyName), t.macroName], color: yellow },
    { tag: [t.typeName, t.className, t.namespace], color: cyan },
    { tag: t.labelName, color: lightGray },
    { tag: [t.heading, t.strong], color: blue, fontWeight: 'bold' },
    { tag: t.emphasis, fontStyle: 'italic' },
    { tag: t.strikethrough, textDecoration: 'line-through' },
    { tag: t.invalid, color: lightRed },
  ],
}
