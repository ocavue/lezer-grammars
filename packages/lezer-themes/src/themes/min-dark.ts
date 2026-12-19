import { tags as t } from '@lezer/highlight'

import type { LezerTheme } from '../types.ts'

const fg = '#b392f0'
const bg = '#1f1f1f'
const darkerGray = '#6b737c'
const red = '#f97583'
const blue = '#79b8ff'
const gray = '#f8f8f8'
const darkGray = '#bbbbbb'
const orange = '#ffab70'
const lightRed = '#ff7a84'
const darkBlue = '#9db1c5'

export const theme: LezerTheme = {
  name: 'min-dark',
  displayName: 'Min Dark',
  type: 'dark',
  fg,
  bg,
  rules: [
    { tag: t.comment, color: darkerGray },
    {
      tag: [
        t.keyword,
        t.operator,
        t.special(t.brace),
        t.function(t.punctuation),
        t.annotation,
        t.processingInstruction,
      ],
      color: red,
    },
    {
      tag: [
        t.self,
        t.null,
        t.atom,
        t.bool,
        t.color,
        t.constant(t.variableName),
        t.standard(t.variableName),
        t.special(t.variableName),
        t.propertyName,
        t.standard(t.typeName),
      ],
      color: blue,
    },
    { tag: [t.unit, t.number], color: gray },
    {
      tag: [
        t.derefOperator,
        t.standard(t.function(t.variableName)),
        t.function(t.propertyName),
        t.attributeName,
      ],
      color: fg,
    },
    { tag: t.separator, color: darkGray },
    { tag: [t.string, t.regexp, t.url, t.labelName, t.tagName, t.link], color: orange },
    { tag: t.emphasis, fontStyle: 'italic' },
    { tag: t.strong, color: lightRed, fontWeight: 'bold' },
    { tag: t.monospace, color: darkBlue },
  ],
}
