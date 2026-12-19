import { tags as t } from '@lezer/highlight'

import type { LezerTheme } from '../types.ts'

const fg = '#a6accd'
const bg = '#1b1e28'
const darkerBlueAlpha = '#767c9db0'
const blue = '#91b4d5'
const cyan = '#5de4c7'
const pink = '#d0679d'
const lightestBlue = '#e4f0fb'
const darkCyan = '#5fb3a1'
const darkBlue = '#7390aa'
const lighterBlue = '#add7ff'
const lightBlueAlpha = '#a6accdc0'
const darkestBlue = '#506477'

export const theme: LezerTheme = {
  name: 'poimandres',
  displayName: 'Poimandres',
  type: 'dark',
  fg,
  bg,
  rules: [
    { tag: t.comment, color: darkerBlueAlpha, fontStyle: 'italic' },
    {
      tag: [
        t.definitionKeyword,
        t.operatorKeyword,
        t.operator,
        t.function(t.punctuation),
        t.className,
        t.namespace,
        t.labelName,
        t.annotation,
        t.changed,
      ],
      color: blue,
    },
    {
      tag: [
        t.moduleKeyword,
        t.modifier,
        t.atom,
        t.unit,
        t.string,
        t.number,
        t.bool,
        t.tagName,
        t.documentMeta,
        t.heading,
      ],
      color: cyan,
    },
    { tag: [t.self, t.docString], color: cyan, fontStyle: 'italic' },
    { tag: [t.null, t.invalid], color: pink },
    { tag: [t.derefOperator, t.processingInstruction], color: fg },
    { tag: [t.angleBracket, t.variableName, t.propertyName, t.meta], color: lightestBlue },
    { tag: [t.regexp, t.escape], color: darkCyan },
    { tag: [t.url, t.link], color: darkBlue, textDecoration: 'underline' },
    {
      tag: [
        t.color,
        t.function(t.variableName),
        t.function(t.propertyName),
        t.macroName,
        t.inserted,
      ],
      color: lighterBlue,
    },
    {
      tag: [t.standard(t.variableName), t.special(t.variableName)],
      color: lighterBlue,
      fontStyle: 'italic',
    },
    {
      tag: [t.special(t.propertyName), t.typeName, t.definition(t.className)],
      color: lightBlueAlpha,
    },
    { tag: [t.attributeName, t.constant(t.className)], color: blue, fontStyle: 'italic' },
    { tag: t.emphasis, color: darkBlue, fontStyle: 'italic' },
    { tag: [t.strong, t.contentSeparator], color: darkBlue, fontWeight: 'bold' },
    { tag: t.quote, fontStyle: 'italic' },
    { tag: t.deleted, color: darkestBlue },
  ],
}
