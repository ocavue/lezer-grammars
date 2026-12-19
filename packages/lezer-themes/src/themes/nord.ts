import { tags as t } from '@lezer/highlight'

import type { LezerTheme } from '../types.ts'

const fg = '#d8dee9'
const bg = '#2e3440'
const comment = '#616e88'
const nord9 = '#81a1c1'
const nord6 = '#eceff4'
const nord14 = '#a3be8c'
const nord13 = '#ebcb8b'
const nord15 = '#b48ead'
const nord8 = '#88c0d0'
const nord7 = '#8fbcbb'
const nord10 = '#5e81ac'
const nord11 = '#bf616a'

export const theme: LezerTheme = {
  name: 'nord',
  displayName: 'Nord',
  type: 'dark',
  fg,
  bg,
  rules: [
    { tag: t.comment, color: comment },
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
      color: nord9,
    },
    { tag: [t.derefOperator, t.punctuation, t.list, t.contentSeparator], color: nord6 },
    { tag: [t.string, t.inserted], color: nord14 },
    { tag: [t.regexp, t.escape, t.changed], color: nord13 },
    { tag: t.number, color: nord15 },
    { tag: t.url, textDecoration: 'underline' },
    {
      tag: [t.function(t.variableName), t.function(t.propertyName), t.macroName, t.heading, t.link],
      color: nord8,
    },
    {
      tag: [t.attributeName, t.typeName, t.definition(t.className), t.constant(t.className)],
      color: nord7,
    },
    { tag: t.className, color: nord7, fontWeight: 'bold' },
    { tag: t.meta, color: nord10 },
    { tag: t.emphasis, fontStyle: 'italic' },
    { tag: t.strong, fontWeight: 'bold' },
    { tag: t.deleted, color: nord11 },
  ],
}
