import { tags as t } from '@lezer/highlight'

import type { LezerTheme } from '../types.ts'

const fg = '#a9b2c3'
const bg = '#21252b'
const gray = '#5f6672'
const red = '#e06c75'
const blue = '#61afef'
const cyan = '#56b6c2'
const green = '#98c379'
const lightBlue = '#c6ccd7'
const purple = '#b57edc'
const darkOrange = '#d19a66'
const orange = '#e5c07b'

export const theme: LezerTheme = {
  name: 'plastic',
  displayName: 'Plastic',
  type: 'dark',
  fg,
  bg,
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
    { tag: t.derefOperator, color: fg },
    { tag: [t.string, t.regexp, t.url, t.link, t.inserted], color: green },
    { tag: t.docString, color: green, fontStyle: 'italic' },
    { tag: [t.variableName, t.propertyName], color: lightBlue },
    { tag: [t.function(t.variableName), t.function(t.propertyName), t.macroName], color: purple },
    { tag: [t.attributeName, t.constant(t.className)], color: darkOrange },
    { tag: [t.typeName, t.className, t.labelName, t.heading], color: orange },
    { tag: t.emphasis, fontStyle: 'italic' },
    { tag: t.strong, fontWeight: 'bold' },
  ],
}
