import { tags as t } from '@lezer/highlight'

import type { LezerTheme } from '../types.ts'

const fg = '#bbbbbb'
const bg = '#262335'
const blue = '#848bbd'
const yellow = '#fede5d'
const red = '#fe4450'
const lightRed = '#f97e72'
const grayAlpha = '#ffffffee'
const cyan = '#36f9f6'
const lightOrange = '#ff8b39'
const orange = '#dd5500'
const pink = '#ff7edb'
const green = '#72f1b8'
const darkGrayAlpha = '#b6b1b1cc'

export const theme: LezerTheme = {
  name: 'synthwave-84',
  displayName: "Synthwave '84",
  type: 'dark',
  fg,
  bg,
  rules: [
    { tag: t.comment, color: blue, fontStyle: 'italic' },
    {
      tag: [
        t.keyword,
        t.operator,
        t.special(t.brace),
        t.function(t.punctuation),
        t.attributeName,
        t.annotation,
        t.processingInstruction,
      ],
      color: yellow,
    },
    { tag: [t.self, t.special(t.variableName)], color: red, fontWeight: 'bold' },
    { tag: [t.null, t.atom, t.unit, t.literal], color: lightRed },
    { tag: [t.updateOperator, t.definitionOperator], color: grayAlpha },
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
    { tag: t.docString, color: lightOrange, fontStyle: 'italic' },
    { tag: [t.url, t.constant(t.className), t.link], color: orange },
    { tag: [t.color, t.typeName, t.className, t.namespace, t.labelName], color: red },
    {
      tag: [
        t.variableName,
        t.local(t.definition(t.variableName)),
        t.constant(t.definition(t.variableName)),
        t.propertyName,
        t.heading,
      ],
      color: pink,
    },
    { tag: t.definition(t.variableName), color: pink, fontStyle: 'italic' },
    { tag: t.standard(t.variableName), color: pink, fontWeight: 'bold' },
    { tag: t.tagName, color: green },
    { tag: t.quote, color: darkGrayAlpha, fontStyle: 'italic' },
  ],
}
