import { tags as t } from '@lezer/highlight'

import type { LezerTheme } from '../types.ts'

const fg = '#f8f8f8'
const bg = '#390000'
const lightestRed = '#e7c0c0'
const darkerRed = '#f12727'
const red = '#ff6262'
const darkerOrange = '#fb9a4b'
const darkRed3 = '#994646'
const darkestRed = '#ec0d1e'
const darkRed = '#cd8d8d'
const darkOrange = '#ffb454'
const yellow = '#ffe862'
const lightRed = '#eb939a'
const orange = '#fec758'
const green = '#9df39f'
const darkGreen = '#41a83e'
const lighterRed = '#ec9799'
const gray = '#ffffff'

export const theme: LezerTheme = {
  name: 'red',
  displayName: 'Red',
  type: 'dark',
  fg,
  bg,
  rules: [
    { tag: t.comment, color: lightestRed, fontStyle: 'italic' },
    { tag: [t.keyword, t.operator, t.processingInstruction, t.quote], color: darkerRed },
    {
      tag: [
        t.definitionKeyword,
        t.modifier,
        t.function(t.operator),
        t.function(t.punctuation),
        t.annotation,
      ],
      color: red,
      fontWeight: 'bold',
    },
    {
      tag: [t.self, t.variableName, t.propertyName, t.emphasis],
      color: darkerOrange,
      fontStyle: 'italic',
    },
    { tag: [t.null, t.atom, t.literal], color: darkRed3 },
    { tag: [t.derefOperator, t.url], color: fg },
    { tag: [t.special(t.brace), t.attributeName, t.tagName, t.meta], color: darkestRed },
    { tag: [t.string, t.link, t.monospace], color: darkRed },
    { tag: [t.regexp, t.standard(t.function(t.variableName))], color: darkOrange },
    { tag: t.escape, color: yellow },
    { tag: [t.color, t.standard(t.variableName)], color: lightRed },
    {
      tag: [
        t.function(t.variableName),
        t.function(t.propertyName),
        t.special(t.attributeName),
        t.typeName,
        t.className,
        t.namespace,
        t.macroName,
        t.labelName,
        t.standard(t.tagName),
      ],
      color: orange,
    },
    { tag: t.standard(t.typeName), color: green },
    { tag: t.heading, color: orange, fontWeight: 'bold' },
    { tag: t.strong, color: darkerOrange, fontWeight: 'bold' },
    { tag: t.list, color: red },
    { tag: t.strikethrough, textDecoration: 'line-through' },
    { tag: t.inserted, color: darkGreen },
    { tag: t.deleted, color: lighterRed },
    { tag: t.invalid, color: gray },
  ],
}
