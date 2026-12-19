import { tags as t } from '@lezer/highlight'

import type { LezerTheme } from '../types.ts'

const fg = '#000000'
const bg = '#ffffff'
const darkGreen = '#008000'
const blue = '#0000ff'
const purple = '#af00db'
const green = '#098658'
const red = '#800000'
const lightRed = '#a31515'
const pink = '#811f3f'
const lightestRed = '#ee0000'
const darkerBlue = '#0451a5'
const darkestBlue = '#001080'
const darkBlue = '#0070c1'
const orange = '#795e26'
const lighterRed = '#e50000'
const cyan = '#267f99'
const darkBlue3 = '#000080'
const lightRed3 = '#cd3131'

export const theme: LezerTheme = {
  name: 'light-plus',
  displayName: 'Light Plus',
  type: 'light',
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
        t.meta,
      ],
      color: blue,
    },
    { tag: [t.controlKeyword, t.moduleKeyword], color: purple },
    { tag: t.operatorKeyword, color: fg },
    { tag: [t.unit, t.number, t.inserted], color: green },
    { tag: [t.angleBracket, t.tagName, t.monospace], color: red },
    { tag: [t.string, t.deleted], color: lightRed },
    { tag: t.regexp, color: pink },
    { tag: t.escape, color: lightestRed },
    { tag: [t.url, t.link], color: lightRed, textDecoration: 'underline' },
    { tag: [t.color, t.changed], color: darkerBlue },
    {
      tag: [t.variableName, t.propertyName, t.special(t.definition(t.propertyName))],
      color: darkestBlue,
    },
    { tag: t.constant(t.variableName), color: darkBlue },
    { tag: [t.function(t.variableName), t.function(t.propertyName), t.macroName], color: orange },
    {
      tag: [t.special(t.propertyName), t.attributeName, t.constant(t.className)],
      color: lighterRed,
    },
    { tag: [t.typeName, t.className, t.namespace], color: cyan },
    { tag: t.heading, color: red, fontWeight: 'bold' },
    { tag: t.emphasis, fontStyle: 'italic' },
    { tag: t.strong, color: darkBlue3, fontWeight: 'bold' },
    { tag: t.strikethrough, textDecoration: 'line-through' },
    { tag: t.invalid, color: lightRed3 },
  ],
}
