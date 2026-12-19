import { tags as t } from '@lezer/highlight'

import type { LezerTheme } from '../types.ts'

const fg = '#24292e'
const bg = '#ffffff'
const gray = '#6a737d'
const red = '#d73a49'
const blue = '#005cc5'
const darkBlue = '#032f62'
const orange = '#e36209'
const purple = '#6f42c1'
const green = '#22863a'
const darkRed = '#b31d28'

export const theme: LezerTheme = {
  name: 'github-light',
  displayName: 'GitHub Light',
  type: 'light',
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
    { tag: [t.special(t.brace), t.string, t.regexp], color: darkBlue },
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
    { tag: t.link, color: darkBlue, textDecoration: 'underline' },
    { tag: t.strikethrough, textDecoration: 'line-through' },
    { tag: t.deleted, color: darkRed },
    { tag: t.invalid, color: darkRed, fontStyle: 'italic' },
  ],
}
