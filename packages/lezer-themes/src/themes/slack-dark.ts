import { tags as t } from '@lezer/highlight'

import type { LezerTheme } from '../types.ts'

const fg = '#e6e6e6'
const darkGreen = '#6a9955'
const blue = '#569cd6'
const pink = '#c586c0'
const lightGray = '#d4d4d4'
const green = '#b5cea8'
const gray = '#808080'
const orange = '#ce9178'
const red = '#d16969'
const lightOrange = '#d7ba7d'
const lightBlue = '#9cdcfe'
const yellow = '#dcdcaa'
const cyan = '#4ec9b0'
const lightRed = '#f44747'

export const theme: LezerTheme = {
  name: 'slack-dark',
  displayName: 'Slack Dark',
  type: 'dark',
  fg,
  bg: '#222222',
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
        t.labelName,
        t.tagName,
        t.meta,
        t.changed,
      ],
      color: blue,
    },
    { tag: [t.controlKeyword, t.moduleKeyword], color: pink },
    { tag: [t.operatorKeyword, t.operator], color: lightGray },
    { tag: [t.unit, t.number, t.inserted], color: green },
    { tag: t.derefOperator, color: fg },
    { tag: t.angleBracket, color: gray },
    { tag: [t.string, t.color, t.link, t.monospace, t.deleted], color: orange },
    { tag: t.regexp, color: red },
    { tag: t.escape, color: lightOrange },
    { tag: t.url, textDecoration: 'underline' },
    { tag: [t.variableName, t.propertyName, t.constant(t.className)], color: lightBlue },
    { tag: [t.function(t.variableName), t.function(t.propertyName), t.macroName], color: yellow },
    { tag: [t.typeName, t.className, t.namespace], color: cyan },
    { tag: [t.heading, t.strong], color: blue, fontWeight: 'bold' },
    { tag: t.emphasis, fontStyle: 'italic' },
    { tag: t.strikethrough, textDecoration: 'line-through' },
    { tag: t.invalid, color: lightRed },
  ],
}
