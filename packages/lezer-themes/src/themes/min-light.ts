import { tags as t } from '@lezer/highlight'

import type { LezerTheme } from '../types.ts'

const fg = '#24292e'
const gray = '#c2c3c5'
const red = '#d32f2f'
const blue = '#1976d2'
const green = '#22863a'
const purple = '#6f42c1'
const darkBlue = '#2b5581'

export const theme: LezerTheme = {
  name: 'min-light',
  displayName: 'Min Light',
  type: 'light',
  fg,
  bg: '#ffffff',
  rules: [
    { tag: t.comment, color: gray },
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
        t.derefOperator,
        t.definition(t.propertyName),
        t.special(t.propertyName),
        t.definition(t.className),
      ],
      color: fg,
    },
    {
      tag: [
        t.null,
        t.atom,
        t.number,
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
    { tag: [t.string, t.regexp, t.url, t.labelName, t.tagName, t.link], color: green },
    {
      tag: [
        t.function(t.variableName),
        t.function(t.propertyName),
        t.attributeName,
        t.typeName,
        t.className,
        t.namespace,
        t.macroName,
      ],
      color: purple,
    },
    { tag: [t.heading, t.strong], color: purple, fontWeight: 'bold' },
    { tag: t.emphasis, fontStyle: 'italic' },
    { tag: t.monospace, color: darkBlue },
    { tag: t.strikethrough, textDecoration: 'line-through' },
  ],
}
