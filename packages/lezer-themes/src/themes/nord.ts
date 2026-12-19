import { tags as t } from '@lezer/highlight'

import type { LezerTheme } from '../types.ts'

const fg = '#d8dee9ff'
const bg = '#2e3440ff'
const darkerBlue = '#616e88'
const blue = '#81a1c1'
const lighterBlue = '#eceff4'
const green = '#a3be8c'
const orange = '#ebcb8b'
const pink = '#b48ead'
const lightBlue = '#d8dee9'
const lightCyan = '#88c0d0'
const cyan = '#8fbcbb'
const darkBlue = '#5e81ac'
const red = '#bf616a'

export const theme: LezerTheme = {
  name: 'nord',
  displayName: 'Nord',
  type: 'dark',
  fg,
  bg,
  rules: [
    { tag: t.comment, color: darkerBlue },
    {
      tag: [
        t.keyword,
        t.operator,
        t.angleBracket,
        t.function(t.punctuation),
        t.bool,
        t.color,
        t.standard(t.variableName),
        t.special(t.variableName),
        t.labelName,
        t.tagName,
        t.annotation,
      ],
      color: blue,
    },
    { tag: [t.derefOperator, t.punctuation, t.list, t.contentSeparator], color: lighterBlue },
    { tag: [t.string, t.url, t.link, t.inserted], color: green },
    { tag: [t.regexp, t.escape, t.changed], color: orange },
    { tag: t.number, color: pink },
    { tag: [t.variableName, t.propertyName, t.invalid], color: lightBlue },
    {
      tag: [t.function(t.variableName), t.function(t.propertyName), t.macroName, t.heading],
      color: lightCyan,
    },
    {
      tag: [
        t.special(t.propertyName),
        t.attributeName,
        t.typeName,
        t.definition(t.className),
        t.constant(t.className),
      ],
      color: cyan,
    },
    { tag: t.className, color: cyan, fontWeight: 'bold' },
    { tag: t.meta, color: darkBlue },
    { tag: t.emphasis, fontStyle: 'italic' },
    { tag: t.strong, fontWeight: 'bold' },
    { tag: t.deleted, color: red },
  ],
}
