import { tags as t } from '@lezer/highlight'

import type { LezerTheme } from '../types.ts'

const fg = '#383a42'
const bg = '#fafafa'
const gray = '#a0a1a7'
const pink = '#a626a4'
const red = '#e45649'
const orange = '#986801'
const lightPink = '#ca1243'
const green = '#50a14f'
const blue = '#0184bc'
const lightBlue = '#4078f2'
const lightOrange = '#c18401'

export const theme: LezerTheme = {
  name: 'one-light',
  displayName: 'One Light',
  type: 'light',
  fg,
  bg,
  rules: [
    { tag: t.comment, color: gray, fontStyle: 'italic' },
    {
      tag: [
        t.keyword,
        t.function(t.operator),
        t.function(t.punctuation),
        t.annotation,
        t.processingInstruction,
        t.changed,
      ],
      color: pink,
    },
    {
      tag: [t.operatorKeyword, t.definition(t.variableName), t.special(t.propertyName)],
      color: fg,
    },
    {
      tag: [
        t.self,
        t.url,
        t.variableName,
        t.local(t.definition(t.variableName)),
        t.constant(t.definition(t.variableName)),
        t.propertyName,
        t.special(t.definition(t.propertyName)),
        t.labelName,
        t.tagName,
        t.heading,
        t.link,
        t.deleted,
      ],
      color: red,
    },
    {
      tag: [t.null, t.atom, t.unit, t.literal, t.attributeName, t.constant(t.className), t.quote],
      color: orange,
    },
    { tag: t.special(t.brace), color: lightPink },
    { tag: [t.string, t.monospace, t.inserted, t.invalid], color: green },
    { tag: t.docString, color: green, fontStyle: 'italic' },
    {
      tag: [t.regexp, t.escape, t.standard(t.function(t.variableName)), t.standard(t.typeName)],
      color: blue,
    },
    {
      tag: [
        t.function(t.variableName),
        t.function(t.definition(t.variableName)),
        t.function(t.propertyName),
        t.macroName,
      ],
      color: lightBlue,
    },
    { tag: [t.typeName, t.className, t.namespace], color: lightOrange },
    { tag: t.emphasis, color: pink, fontStyle: 'italic' },
    { tag: t.strong, color: orange, fontWeight: 'bold' },
  ],
}
