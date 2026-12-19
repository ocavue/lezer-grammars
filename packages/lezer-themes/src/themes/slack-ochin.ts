import { tags as t } from '@lezer/highlight'

import type { LezerTheme } from '../types.ts'

const fg = '#002339'
const bg = '#ffffff'
const darkGreen = '#357b42'
const purple = '#7b30d0'
const cyan = '#0991b6'
const lightOrange = '#da5221'
const gray = '#000000'
const darkBlue = '#174781'
const pink = '#a44185'
const darkOrange = '#924205'
const lightestBlue = '#2f86d2'
const darkPink = '#b1108e'
const green = '#7eb233'
const lightCyan = '#1ab394'
const orange = '#df8618'
const blue = '#0444ac'
const lightPink = '#dc3eb7'
const lightBlue = '#1172c7'
const darkerBlue = '#034c7c'
const lightBlue3 = '#4e76b5'
const darkPurple = '#87429a'
const lighterBlue = '#207bb8'

export const theme: LezerTheme = {
  name: 'slack-ochin',
  displayName: 'Slack Ochin',
  type: 'light',
  fg,
  bg,
  rules: [
    { tag: t.comment, color: darkGreen, fontStyle: 'italic' },
    { tag: [t.keyword, t.operator, t.processingInstruction], color: purple },
    {
      tag: [t.definitionKeyword, t.function(t.operator), t.function(t.punctuation), t.annotation],
      color: cyan,
    },
    { tag: t.modifier, color: lightOrange },
    { tag: t.self, color: gray },
    { tag: [t.null, t.atom, t.literal], color: darkBlue },
    { tag: t.derefOperator, color: fg },
    { tag: [t.special(t.brace), t.string, t.regexp, t.link], color: pink },
    { tag: t.url, color: darkOrange },
    {
      tag: [
        t.variableName,
        t.local(t.definition(t.variableName)),
        t.constant(t.definition(t.variableName)),
        t.propertyName,
      ],
      color: lightestBlue,
    },
    { tag: t.definition(t.variableName), color: darkPink },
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
    { tag: [t.attributeName, t.constant(t.className)], color: orange, fontStyle: 'italic' },
    {
      tag: [t.typeName, t.definition(t.className), t.namespace, t.labelName, t.standard(t.tagName)],
      color: blue,
    },
    { tag: t.standard(t.typeName), color: lightPink },
    { tag: t.className, color: lightBlue },
    { tag: t.heading, color: darkerBlue },
    { tag: t.emphasis, color: darkBlue, fontStyle: 'italic' },
    { tag: t.strong, color: lightBlue3, fontWeight: 'bold' },
    { tag: t.quote, color: darkPurple },
    { tag: t.list, color: lighterBlue },
    {
      tag: t.invalid,
      color: lighterBlue,
      fontStyle: 'italic',
      fontWeight: 'bold',
      textDecoration: 'underline',
    },
  ],
}
