import { tags as t } from '@lezer/highlight'

import type { LezerTheme } from '../types.ts'

const fg = '#a6accd'
const comment = '#767c9db0'
const className = '#91b4d5'
const cyan = '#5de4c7'
const pink = '#d0679d'
const variable = '#e4f0fb'
const darkCyan = '#5fb3a1'
const link = '#7390aa'
const func = '#add7ff'
const typeBlue = '#a6accdc0'
const deleted = '#506477'

export const theme: LezerTheme = {
  name: 'poimandres',
  displayName: 'Poimandres',
  type: 'dark',
  fg,
  bg: '#1b1e28',
  rules: [
    { tag: t.comment, color: comment, fontStyle: 'italic' },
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
      color: className,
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
      ],
      color: cyan,
    },
    { tag: t.self, color: cyan, fontStyle: 'italic' },
    { tag: [t.null, t.invalid], color: pink },
    { tag: [t.derefOperator, t.standard(t.variableName), t.processingInstruction], color: fg },
    { tag: [t.angleBracket, t.variableName, t.propertyName, t.meta], color: variable },
    { tag: [t.regexp, t.escape], color: darkCyan },
    { tag: [t.url, t.link], color: link, textDecoration: 'underline' },
    {
      tag: [
        t.color,
        t.function(t.variableName),
        t.function(t.propertyName),
        t.macroName,
        t.inserted,
      ],
      color: func,
    },
    { tag: t.special(t.variableName), color: func, fontStyle: 'italic' },
    { tag: t.attributeName, color: darkCyan, fontStyle: 'italic' },
    { tag: t.typeName, color: typeBlue },
    { tag: t.constant(t.className), color: className, fontStyle: 'italic' },
    { tag: t.heading, color: variable, fontWeight: 'bold' },
    { tag: t.emphasis, color: link, fontStyle: 'italic' },
    { tag: [t.strong, t.contentSeparator], color: link, fontWeight: 'bold' },
    { tag: t.quote, fontStyle: 'italic' },
    { tag: t.strikethrough, textDecoration: 'line-through' },
    { tag: t.deleted, color: deleted },
  ],
}
