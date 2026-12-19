import { tags as t } from '@lezer/highlight'

import type { LezerTheme } from '../types.ts'

const fg = '#b392f0'
const gray = '#6b737c'
const red = '#f97583'
const blue = '#79b8ff'
const white = '#f8f8f8'
const orange = '#ffab70'
const lightRed = '#ff7a84'
const grayBlue = '#9db1c5'

export const theme: LezerTheme = {
  name: 'min-dark',
  displayName: 'Min Dark',
  type: 'dark',
  fg,
  bg: '#1f1f1f',
  rules: [
    { tag: t.comment, color: gray },
    {
      tag: [
        t.keyword,
        t.operator,
        t.special(t.brace),
        t.function(t.punctuation),
        t.processingInstruction,
      ],
      color: red,
    },
    { tag: [t.self, t.atom, t.derefOperator, t.standard(t.function(t.variableName))], color: fg },
    {
      tag: [
        t.null,
        t.bool,
        t.color,
        t.constant(t.variableName),
        t.standard(t.variableName),
        t.standard(t.typeName),
      ],
      color: blue,
    },
    { tag: [t.unit, t.number], color: white },
    { tag: [t.string, t.regexp, t.url, t.tagName, t.link], color: orange },
    { tag: [t.heading, t.strong], color: lightRed, fontWeight: 'bold' },
    { tag: t.emphasis, fontStyle: 'italic' },
    { tag: t.monospace, color: grayBlue },
    { tag: t.strikethrough, textDecoration: 'line-through' },
  ],
}
