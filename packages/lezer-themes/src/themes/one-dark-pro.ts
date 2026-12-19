import { tags as t } from '@lezer/highlight'

import type { LezerTheme } from '../types.ts'

const fg = '#abb2bf'
const bg = '#282c34'
const gray = '#7f848e'
const purple = '#c678dd'
const orange = '#e5c07b'
const darkOrange = '#d19a66'
const red = '#e06c75'
const cyan = '#56b6c2'
const green = '#98c379'
const blue = '#61afef'
const lightGray = '#ffffff'

export const theme: LezerTheme = {
  name: 'one-dark-pro',
  displayName: 'One Dark Pro',
  type: 'dark',
  fg,
  bg,
  rules: [
    { tag: t.comment, color: gray, fontStyle: 'italic' },
    {
      tag: [
        t.keyword,
        t.function(t.operator),
        t.special(t.brace),
        t.function(t.punctuation),
        t.annotation,
        t.processingInstruction,
        t.emphasis,
      ],
      color: purple,
    },
    {
      tag: [
        t.self,
        t.constant(t.variableName),
        t.constant(t.definition(t.variableName)),
        t.standard(t.variableName),
        t.special(t.variableName),
        t.typeName,
        t.className,
        t.namespace,
      ],
      color: orange,
    },
    { tag: [t.null, t.atom, t.literal, t.attributeName, t.strong], color: darkOrange },
    {
      tag: [
        t.unit,
        t.regexp,
        t.variableName,
        t.local(t.definition(t.variableName)),
        t.propertyName,
        t.special(t.definition(t.propertyName)),
        t.labelName,
        t.tagName,
        t.heading,
        t.deleted,
      ],
      color: red,
    },
    {
      tag: [
        t.arithmeticOperator,
        t.logicOperator,
        t.bitwiseOperator,
        t.compareOperator,
        t.updateOperator,
        t.definitionOperator,
        t.escape,
        t.standard(t.function(t.variableName)),
        t.constant(t.className),
      ],
      color: cyan,
    },
    { tag: [t.string, t.inserted], color: green },
    { tag: t.docString, color: green, fontStyle: 'italic' },
    { tag: [t.url, t.link], color: green, textDecoration: 'underline' },
    { tag: t.definition(t.variableName), color: red, fontStyle: 'italic' },
    {
      tag: [
        t.function(t.variableName),
        t.function(t.definition(t.variableName)),
        t.function(t.propertyName),
        t.macroName,
      ],
      color: blue,
    },
    { tag: t.special(t.propertyName), color: fg },
    { tag: t.invalid, color: lightGray },
  ],
}
