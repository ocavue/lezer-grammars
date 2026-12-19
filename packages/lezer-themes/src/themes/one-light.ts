import { tags as t } from '@lezer/highlight'

import type { LezerTheme } from '../types.ts'

const fg = '#383a42'
const gray = '#a0a1a7'
const purple = '#a626a4'
const red = '#e45649'
const yellow = '#986801'
const lightPink = '#ca1243'
const green = '#50a14f'
const cyan = '#0184bc'
const blue = '#4078f2'
const lightYellow = '#c18401'

export const theme: LezerTheme = {
  name: 'one-light',
  displayName: 'One Light',
  type: 'light',
  fg,
  bg: '#fafafa',
  rules: [
    { tag: t.comment, color: gray, fontStyle: 'italic' },
    {
      tag: [
        t.keyword,
        t.function(t.operator),
        t.function(t.punctuation),
        t.url,
        t.annotation,
        t.processingInstruction,
        t.changed,
      ],
      color: purple,
    },
    { tag: [t.operatorKeyword, t.definition(t.variableName)], color: fg },
    {
      tag: [
        t.self,
        t.variableName,
        t.local(t.definition(t.variableName)),
        t.constant(t.definition(t.variableName)),
        t.propertyName,
        t.labelName,
        t.tagName,
        t.heading,
        t.deleted,
      ],
      color: red,
    },
    {
      tag: [t.null, t.atom, t.unit, t.literal, t.attributeName, t.constant(t.className), t.quote],
      color: yellow,
    },
    { tag: t.special(t.brace), color: lightPink },
    { tag: [t.string, t.monospace, t.inserted, t.invalid], color: green },
    {
      tag: [t.regexp, t.escape, t.standard(t.function(t.variableName)), t.standard(t.typeName)],
      color: cyan,
    },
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
    { tag: [t.typeName, t.className, t.namespace], color: lightYellow },
    { tag: t.emphasis, color: purple, fontStyle: 'italic' },
    { tag: t.strong, color: yellow, fontWeight: 'bold' },
    { tag: t.strikethrough, textDecoration: 'line-through' },
  ],
}
