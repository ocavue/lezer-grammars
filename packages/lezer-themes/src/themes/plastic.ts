import { tags as t } from '@lezer/highlight'

import type { LezerTheme } from '../types.ts'

const fg = '#a9b2c3'
const gray = '#5f6672'
const red = '#e06c75'
const blue = '#61afef'
const cyan = '#56b6c2'
const green = '#98c379'
const lightGray = '#c6ccd7'
const purple = '#b57edc'
const orange = '#d19a66'
const yellow = '#e5c07b'

export const theme: LezerTheme = {
  name: 'plastic',
  displayName: 'Plastic',
  type: 'dark',
  fg,
  bg: '#21252b',
  rules: [
    { tag: t.comment, color: gray, fontStyle: 'italic' },
    {
      tag: [t.keyword, t.operator, t.special(t.variableName), t.processingInstruction, t.deleted],
      color: red,
    },
    {
      tag: [
        t.definitionKeyword,
        t.modifier,
        t.function(t.operator),
        t.function(t.punctuation),
        t.namespace,
        t.annotation,
      ],
      color: blue,
    },
    { tag: [t.null, t.atom, t.literal], color: cyan },
    { tag: [t.derefOperator, t.url], color: fg },
    { tag: [t.string, t.regexp, t.link, t.monospace, t.inserted], color: green },
    { tag: [t.variableName, t.propertyName], color: lightGray },
    { tag: [t.function(t.variableName), t.function(t.propertyName), t.macroName], color: purple },
    { tag: [t.attributeName, t.constant(t.className)], color: orange },
    { tag: [t.typeName, t.className, t.labelName, t.heading], color: yellow },
    { tag: t.emphasis, fontStyle: 'italic' },
    { tag: t.strong, fontWeight: 'bold' },
    { tag: t.strikethrough, textDecoration: 'line-through' },
  ],
}
