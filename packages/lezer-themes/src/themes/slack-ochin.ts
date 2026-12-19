import { tags as t } from '@lezer/highlight'

import type { LezerTheme } from '../types.ts'

const fg = '#002339'
const darkGreen = '#357b42'
const purple = '#7b30d0'
const cyan = '#0991b6'
const modifier = '#da5221'
const black = '#000000'
const literal = '#174781'
const string = '#a44185'
const url = '#924205'
const variable = '#2f86d2'
const definition = '#b1108e'
const green = '#7eb233'
const lightCyan = '#1ab394'
const attribute = '#df8618'
const typeBlue = '#0444ac'
const builtin = '#dc3eb7'
const className = '#1172c7'
const heading = '#034c7c'
const strong = '#4e76b5'
const darkPurple = '#87429a'
const blue = '#207bb8'

export const theme: LezerTheme = {
  name: 'slack-ochin',
  displayName: 'Slack Ochin',
  type: 'light',
  fg,
  bg: '#ffffff',
  rules: [
    { tag: t.comment, color: darkGreen, fontStyle: 'italic' },
    { tag: [t.keyword, t.operator, t.processingInstruction], color: purple },
    {
      tag: [t.definitionKeyword, t.function(t.operator), t.function(t.punctuation), t.annotation],
      color: cyan,
    },
    { tag: t.modifier, color: modifier },
    { tag: t.self, color: black },
    { tag: [t.null, t.atom, t.literal], color: literal },
    { tag: t.derefOperator, color: fg },
    { tag: [t.special(t.brace), t.string, t.regexp, t.link], color: string },
    { tag: t.url, color: url },
    {
      tag: [
        t.variableName,
        t.local(t.definition(t.variableName)),
        t.constant(t.definition(t.variableName)),
        t.propertyName,
      ],
      color: variable,
    },
    { tag: t.definition(t.variableName), color: definition },
    {
      tag: [
        t.function(t.variableName),
        t.function(t.definition(t.variableName)),
        t.function(t.propertyName),
        t.macroName,
      ],
      color: green,
    },
    { tag: t.standard(t.function(t.variableName)), color: lightCyan },
    { tag: [t.attributeName, t.constant(t.className)], color: attribute, fontStyle: 'italic' },
    {
      tag: [t.typeName, t.definition(t.className), t.namespace, t.labelName, t.standard(t.tagName)],
      color: typeBlue,
    },
    { tag: t.standard(t.typeName), color: builtin },
    { tag: t.className, color: className },
    { tag: t.heading, color: heading },
    { tag: t.emphasis, color: literal, fontStyle: 'italic' },
    { tag: t.strong, color: strong, fontWeight: 'bold' },
    { tag: t.quote, color: darkPurple },
    { tag: t.list, color: blue },
    { tag: t.strikethrough, textDecoration: 'line-through' },
    {
      tag: t.invalid,
      color: blue,
      fontStyle: 'italic',
      fontWeight: 'bold',
      textDecoration: 'underline',
    },
  ],
}
