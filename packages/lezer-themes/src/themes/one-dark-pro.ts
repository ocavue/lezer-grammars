import { tags as t } from '@lezer/highlight'

import type { LezerTheme } from '../types.ts'

const fg = '#abb2bf'
const gray = '#7f848e'
const purple = '#c678dd'
const yellow = '#e5c07b'
const orange = '#d19a66'
const red = '#e06c75'
const cyan = '#56b6c2'
const green = '#98c379'
const blue = '#61afef'
const white = '#ffffff'

export const theme: LezerTheme = {
  name: 'one-dark-pro',
  displayName: 'One Dark Pro',
  type: 'dark',
  fg,
  bg: '#282c34',
  rules: [
    { tag: t.comment, color: gray, fontStyle: 'italic' },
    {
      tag: [
        t.keyword,
        t.function(t.operator),
        t.special(t.brace),
        t.function(t.punctuation),
        t.standard(t.typeName),
        t.annotation,
        t.processingInstruction,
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
      color: yellow,
    },
    { tag: [t.null, t.atom, t.literal, t.attributeName], color: orange },
    {
      tag: [
        t.unit,
        t.regexp,
        t.variableName,
        t.local(t.definition(t.variableName)),
        t.propertyName,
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
    { tag: [t.string, t.monospace, t.inserted], color: green },
    { tag: t.url, color: purple, textDecoration: 'underline' },
    { tag: t.definition(t.variableName), color: red, fontStyle: 'italic' },
    {
      tag: [
        t.function(t.variableName),
        t.function(t.definition(t.variableName)),
        t.function(t.propertyName),
        t.macroName,
        t.link,
      ],
      color: blue,
    },
    { tag: t.emphasis, color: purple, fontStyle: 'italic' },
    { tag: t.strong, color: orange, fontWeight: 'bold' },
    { tag: t.strikethrough, textDecoration: 'line-through' },
    { tag: t.invalid, color: white },
  ],
}
