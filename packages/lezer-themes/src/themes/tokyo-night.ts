import { tags as t } from '@lezer/highlight'

import type { LezerTheme } from '../types.ts'

const fg = '#a9b1d6'
const bg = '#1a1b26'
const darkBlue5 = '#51597d'
const purple = '#bb9af7'
const darkestBlue = '#7dcfff'
const darkPurple = '#9d7cd8'
const darkerBlue = '#89ddff'
const red = '#f7768e'
const orange = '#ff9e64'
const darkBlue = '#9abdf5'
const pink = '#ba3c97'
const green = '#9ece6a'
const lightCyan = '#b4f9f8'
const cyan = '#73daca'
const blue = '#c0caf5'
const darkOrange = '#e0af68'
const darkBlue3 = '#7aa2f7'
const darkerCyan = '#0db9d7'
const darkerRed = '#de5971'
const darkCyan = '#449dab'
const darkestRed = '#914c54'
const darkBlue4 = '#6183bb'
const darkRed = '#ff5370'

export const theme: LezerTheme = {
  name: 'tokyo-night',
  displayName: 'Tokyo Night',
  type: 'dark',
  fg,
  bg,
  rules: [
    { tag: t.comment, color: darkBlue5, fontStyle: 'italic' },
    {
      tag: [
        t.keyword,
        t.logicOperator,
        t.bitwiseOperator,
        t.compareOperator,
        t.function(t.operator),
        t.function(t.punctuation),
        t.attributeName,
        t.constant(t.className),
        t.annotation,
      ],
      color: purple,
    },
    { tag: [t.moduleKeyword, t.special(t.brace), t.propertyName], color: darkestBlue },
    { tag: t.modifier, color: darkPurple, fontStyle: 'italic' },
    { tag: [t.operatorKeyword, t.operator, t.punctuation, t.escape, t.list], color: darkerBlue },
    { tag: [t.self, t.unit, t.special(t.variableName), t.tagName], color: red },
    {
      tag: [
        t.null,
        t.atom,
        t.number,
        t.bool,
        t.color,
        t.constant(t.variableName),
        t.constant(t.definition(t.variableName)),
      ],
      color: orange,
    },
    { tag: t.bracket, color: darkBlue },
    { tag: t.angleBracket, color: pink },
    { tag: t.string, color: green },
    { tag: t.regexp, color: lightCyan },
    { tag: [t.url, t.link], color: cyan, textDecoration: 'underline' },
    {
      tag: [
        t.variableName,
        t.local(t.definition(t.variableName)),
        t.special(t.definition(t.propertyName)),
        t.typeName,
        t.className,
        t.labelName,
        t.heading,
      ],
      color: blue,
    },
    { tag: t.definition(t.variableName), color: darkOrange },
    {
      tag: [
        t.function(t.variableName),
        t.function(t.definition(t.variableName)),
        t.function(t.propertyName),
        t.function(t.definition(t.propertyName)),
        t.macroName,
      ],
      color: darkBlue3,
    },
    {
      tag: [
        t.standard(t.function(t.variableName)),
        t.special(t.propertyName),
        t.standard(t.typeName),
        t.namespace,
      ],
      color: darkerCyan,
    },
    { tag: [t.definition(t.propertyName), t.meta], color: cyan },
    { tag: t.documentMeta, color: darkerRed },
    { tag: t.emphasis, color: blue, fontStyle: 'italic' },
    { tag: t.strong, color: blue, fontWeight: 'bold' },
    { tag: t.quote, fontStyle: 'italic' },
    { tag: t.contentSeparator, color: darkBlue5, fontWeight: 'bold' },
    { tag: t.inserted, color: darkCyan },
    { tag: t.deleted, color: darkestRed },
    { tag: t.changed, color: darkBlue4 },
    { tag: t.invalid, color: darkRed },
  ],
}
