import { tags as t } from '@lezer/highlight'

import type { LezerTheme } from '../types.ts'

const fg = '#002339'
const bg = '#ffffff'
const darkGreen = '#357b42'
const purple = '#7b30d0'
const cyan = '#0991b6'
const lightOrange = '#da5221'
const gray = '#000000'
const darkBlue3 = '#174781'
const pink = '#a44185'
const blue = '#2f86d2'
const darkPink = '#b1108e'
const green = '#7eb233'
const lightCyan = '#1ab394'
const lightPink = '#dc3eb7'
const orange = '#df8618'
const darkestBlue = '#0444ac'
const darkBlue = '#1172c7'
const lightBlue = '#4fb4d8'
const darkBlue4 = '#08134a'
const darkPurple = '#87429a'
const darkerBlue = '#207bb8'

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
    { tag: [t.null, t.atom, t.literal], color: darkBlue3 },
    { tag: [t.string, t.regexp, t.url, t.link], color: pink },
    { tag: t.docString, color: pink, fontStyle: 'italic' },
    {
      tag: [
        t.variableName,
        t.local(t.definition(t.variableName)),
        t.constant(t.definition(t.variableName)),
        t.propertyName,
        t.special(t.definition(t.propertyName)),
      ],
      color: blue,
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
    { tag: [t.special(t.propertyName), t.standard(t.typeName)], color: lightPink },
    { tag: [t.attributeName, t.constant(t.className)], color: orange, fontStyle: 'italic' },
    {
      tag: [t.typeName, t.definition(t.className), t.namespace, t.labelName, t.standard(t.tagName)],
      color: darkestBlue,
    },
    { tag: t.className, color: darkBlue },
    { tag: t.heading, color: lightBlue },
    { tag: t.emphasis, color: darkBlue3, fontStyle: 'italic' },
    { tag: t.strong, color: darkBlue4, fontWeight: 'bold' },
    { tag: t.quote, color: darkPurple },
    { tag: t.list, color: darkerBlue },
    {
      tag: t.invalid,
      color: darkerBlue,
      fontStyle: 'italic',
      fontWeight: 'bold',
      textDecoration: 'underline',
    },
  ],
}
