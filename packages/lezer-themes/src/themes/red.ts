import { tags as t } from '@lezer/highlight'

import type { LezerTheme } from '../types.ts'

const fg = '#f8f8f8'
const bg = '#390000'
const comment = '#e7c0c0'
const keyword = '#f12727'
const definitionKeyword = '#ff6262'
const variable = '#fb9a4b'
const literal = '#994646'
const tag = '#ec0d1e'
const string = '#cd8d8d'
const regexp = '#ffb454'
const yellow = '#ffe862'
const color = '#eb939a'
const func = '#fec758'
const lightGreen = '#9df39f'
const green = '#41a83e'
const deleted = '#ec9799'
const white = '#ffffff'

export const theme: LezerTheme = {
  name: 'red',
  displayName: 'Red',
  type: 'dark',
  fg,
  bg,
  rules: [
    { tag: t.comment, color: comment, fontStyle: 'italic' },
    { tag: [t.keyword, t.operator, t.processingInstruction, t.quote], color: keyword },
    {
      tag: [
        t.definitionKeyword,
        t.modifier,
        t.function(t.operator),
        t.function(t.punctuation),
        t.annotation,
      ],
      color: definitionKeyword,
      fontWeight: 'bold',
    },
    {
      tag: [t.self, t.variableName, t.propertyName, t.emphasis],
      color: variable,
      fontStyle: 'italic',
    },
    { tag: [t.null, t.atom, t.literal], color: literal },
    { tag: [t.derefOperator, t.url], color: fg },
    { tag: [t.special(t.brace), t.attributeName, t.tagName, t.meta], color: tag },
    { tag: [t.string, t.link, t.monospace], color: string },
    { tag: [t.regexp, t.standard(t.function(t.variableName))], color: regexp },
    { tag: t.escape, color: yellow },
    { tag: [t.color, t.standard(t.variableName)], color: color },
    {
      tag: [
        t.function(t.variableName),
        t.function(t.propertyName),
        t.special(t.attributeName),
        t.typeName,
        t.className,
        t.namespace,
        t.macroName,
        t.labelName,
        t.standard(t.tagName),
      ],
      color: func,
    },
    { tag: t.standard(t.typeName), color: lightGreen },
    { tag: t.heading, color: func, fontWeight: 'bold' },
    { tag: t.strong, color: variable, fontWeight: 'bold' },
    { tag: t.list, color: definitionKeyword },
    { tag: t.strikethrough, textDecoration: 'line-through' },
    { tag: t.inserted, color: green },
    { tag: t.deleted, color: deleted },
    { tag: t.invalid, color: white },
  ],
}
