import { tags as t } from '@lezer/highlight'

import type { LezerTheme } from '../types.ts'

const fg = '#d5ced9'
const bg = '#23262e'
const grayAlpha = '#a0a1a7cc'
const purple = '#c74ded'
const red = '#ee5d43'
const cyan = '#00e8c6'
const pink = '#f92672'
const green = '#96e072'
const blue = '#7cb7ff'
const orange = '#f39c12'
const yellow = '#ffe66d'
const darkPink = '#ff00aa'

export const theme: LezerTheme = {
  name: 'andromeeda',
  displayName: 'Andromeeda',
  type: 'dark',
  fg,
  bg,
  rules: [
    { tag: t.comment, color: grayAlpha },
    {
      tag: [
        t.keyword,
        t.function(t.operator),
        t.function(t.punctuation),
        t.special(t.propertyName),
        t.standard(t.typeName),
        t.annotation,
        t.processingInstruction,
        t.emphasis,
      ],
      color: purple,
    },
    { tag: [t.operatorKeyword, t.null, t.atom, t.operator, t.literal, t.deleted], color: red },
    {
      tag: [t.self, t.variableName, t.propertyName, t.special(t.definition(t.propertyName))],
      color: cyan,
    },
    { tag: [t.special(t.brace), t.labelName, t.tagName], color: pink },
    { tag: [t.string, t.url, t.link, t.monospace, t.inserted], color: green },
    { tag: [t.regexp, t.changed], color: blue },
    { tag: [t.number, t.strong], color: orange },
    {
      tag: [
        t.function(t.variableName),
        t.function(t.propertyName),
        t.attributeName,
        t.typeName,
        t.definition(t.className),
        t.constant(t.className),
        t.namespace,
        t.macroName,
        t.list,
      ],
      color: yellow,
    },
    { tag: t.className, color: yellow, textDecoration: 'underline' },
    { tag: t.heading, color: darkPink },
  ],
}
