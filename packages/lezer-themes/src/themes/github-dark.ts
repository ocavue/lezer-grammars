import { tags as t } from '@lezer/highlight'

import type { LezerTheme } from '../types.ts'

const fg = '#e1e4e8'
const bg = '#24292e'
const gray = '#6a737d'
const red = '#f97583'
const blue = '#79b8ff'
const lightBlue = '#9ecbff'
const lighterBlue = '#dbedff'
const orange = '#ffab70'
const purple = '#b392f0'
const green = '#85e89d'
const lightRed = '#fdaeb7'

export const theme: LezerTheme = {
  name: 'github-dark',
  displayName: 'GitHub Dark',
  type: 'dark',
  fg,
  bg,
  rules: [
    { tag: t.comment, color: gray },
    {
      tag: [
        t.keyword,
        t.operator,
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
        t.literal,
        t.constant(t.variableName),
        t.constant(t.definition(t.variableName)),
        t.standard(t.variableName),
        t.special(t.variableName),
        t.standard(t.function(t.variableName)),
        t.standard(t.typeName),
        t.monospace,
      ],
      color: blue,
    },
    { tag: [t.derefOperator, t.local(t.definition(t.variableName))], color: fg },
    { tag: [t.special(t.brace), t.string], color: lightBlue },
    { tag: t.regexp, color: lighterBlue },
    { tag: t.url, textDecoration: 'underline' },
    {
      tag: [t.definition(t.variableName), t.special(t.definition(t.propertyName)), t.changed],
      color: orange,
    },
    {
      tag: [
        t.function(t.variableName),
        t.function(t.definition(t.variableName)),
        t.function(t.propertyName),
        t.attributeName,
        t.typeName,
        t.className,
        t.namespace,
        t.macroName,
        t.labelName,
      ],
      color: purple,
    },
    { tag: [t.tagName, t.quote, t.inserted], color: green },
    { tag: [t.heading, t.contentSeparator], color: blue, fontWeight: 'bold' },
    { tag: t.emphasis, fontStyle: 'italic' },
    { tag: t.strong, fontWeight: 'bold' },
    { tag: t.link, color: lighterBlue, textDecoration: 'underline' },
    { tag: t.strikethrough, textDecoration: 'line-through' },
    { tag: t.deleted, color: lightRed },
    { tag: t.invalid, color: lightRed, fontStyle: 'italic' },
  ],
}
