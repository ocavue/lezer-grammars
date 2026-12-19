import { tags as t } from '@lezer/highlight'

import type { LezerTheme } from '../types.ts'

const fg = '#bbbbbb'
const blue = '#848bbd'
const yellow = '#fede5d'
const red = '#fe4450'
const lightRed = '#f97e72'
const white = '#ffffffee'
const cyan = '#36f9f6'
const lightOrange = '#ff8b39'
const green = '#72f1b8'
const pink = '#ff7edb'
const orange = '#dd5500'
const lightCyan = '#2ee2fa'
const gray = '#b6b1b1cc'

export const theme: LezerTheme = {
  name: 'synthwave-84',
  displayName: "Synthwave '84",
  type: 'dark',
  fg,
  bg: '#262335',
  rules: [
    { tag: t.comment, color: blue, fontStyle: 'italic' },
    {
      tag: [
        t.keyword,
        t.operator,
        t.special(t.brace),
        t.function(t.punctuation),
        t.annotation,
        t.processingInstruction,
      ],
      color: yellow,
    },
    { tag: [t.self, t.special(t.variableName)], color: red, fontWeight: 'bold' },
    { tag: [t.null, t.atom, t.unit, t.literal], color: lightRed },
    { tag: t.derefOperator, color: fg },
    { tag: [t.updateOperator, t.definitionOperator], color: white },
    {
      tag: [
        t.angleBracket,
        t.escape,
        t.function(t.variableName),
        t.function(t.definition(t.variableName)),
        t.function(t.propertyName),
        t.macroName,
      ],
      color: cyan,
    },
    { tag: t.string, color: lightOrange },
    { tag: t.url, color: green, fontStyle: 'italic' },
    { tag: [t.color, t.typeName, t.className, t.namespace, t.labelName], color: red },
    {
      tag: [
        t.variableName,
        t.local(t.definition(t.variableName)),
        t.constant(t.definition(t.variableName)),
        t.propertyName,
      ],
      color: pink,
    },
    { tag: t.definition(t.variableName), color: pink, fontStyle: 'italic' },
    { tag: [t.standard(t.variableName), t.heading], color: pink, fontWeight: 'bold' },
    { tag: t.attributeName, color: yellow, fontStyle: 'italic' },
    { tag: [t.constant(t.className), t.link], color: orange },
    { tag: t.tagName, color: green },
    { tag: t.emphasis, color: lightCyan, fontStyle: 'italic' },
    { tag: t.strong, color: lightCyan, fontWeight: 'bold' },
    { tag: t.quote, color: gray, fontStyle: 'italic' },
    { tag: t.strikethrough, textDecoration: 'line-through' },
  ],
}
