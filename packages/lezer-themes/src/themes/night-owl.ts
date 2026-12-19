import { tags as t } from '@lezer/highlight'

import type { LezerTheme } from '../types.ts'

const fg = '#d6deeb'
const bg = '#011627'
const gray = '#637777'
const purple = '#c792ea'
const cyan = '#7fdbca'
const red = '#ff5874'
const blue = '#82aaff'
const yellow = '#ffeb95'
const darkRed = '#d3423e'
const orange = '#ecc48d'
const darkBlue = '#5ca7e4'
const lightRed = '#f78c6c'
const lighterRed = '#ff869a'
const green = '#c5e478'
const lightGray = '#d7dbe0'
const lightCyan = '#baebe2'
const darkCyan = '#80cbc4'
const lightOrange = '#ffcb8b'
const lighterCyan = '#caece6'
const lightBlue = '#82b1ff'
const darkerBlue = '#697098'
const lightGreen = '#d9f5dd'
const darkGreen = '#036a07'
const darkerRed = '#ff0000'
const lighterBlue = '#a2bffc'
const lighterGray = '#ffffff'

export const theme: LezerTheme = {
  name: 'night-owl',
  displayName: 'Night Owl',
  type: 'dark',
  fg,
  bg,
  rules: [
    { tag: t.comment, color: gray, fontStyle: 'italic' },
    {
      tag: [
        t.keyword,
        t.arithmeticOperator,
        t.logicOperator,
        t.bitwiseOperator,
        t.compareOperator,
        t.updateOperator,
        t.definitionOperator,
        t.function(t.operator),
        t.function(t.punctuation),
        t.annotation,
      ],
      color: purple,
    },
    {
      tag: [
        t.controlKeyword,
        t.moduleKeyword,
        t.modifier,
        t.derefOperator,
        t.processingInstruction,
        t.emphasis,
      ],
      color: purple,
      fontStyle: 'italic',
    },
    {
      tag: [
        t.operatorKeyword,
        t.self,
        t.operator,
        t.angleBracket,
        t.color,
        t.standard(t.variableName),
        t.special(t.variableName),
        t.meta,
      ],
      color: cyan,
    },
    { tag: [t.null, t.bool], color: red },
    {
      tag: [t.atom, t.constant(t.variableName), t.constant(t.definition(t.variableName))],
      color: blue,
    },
    { tag: t.unit, color: yellow },
    { tag: t.special(t.brace), color: darkRed },
    { tag: t.string, color: orange },
    { tag: t.regexp, color: darkBlue },
    { tag: [t.escape, t.number], color: lightRed },
    { tag: [t.url, t.link], color: lighterRed, textDecoration: 'underline' },
    {
      tag: [
        t.variableName,
        t.local(t.definition(t.variableName)),
        t.standard(t.function(t.variableName)),
        t.special(t.definition(t.propertyName)),
        t.typeName,
      ],
      color: green,
    },
    { tag: t.definition(t.variableName), color: lightGray },
    {
      tag: [
        t.function(t.variableName),
        t.function(t.definition(t.variableName)),
        t.function(t.propertyName),
        t.macroName,
      ],
      color: blue,
      fontStyle: 'italic',
    },
    { tag: t.propertyName, color: lightCyan },
    { tag: [t.special(t.propertyName), t.monospace], color: darkCyan },
    { tag: [t.attributeName, t.constant(t.className)], color: green, fontStyle: 'italic' },
    { tag: t.className, color: lightOrange },
    { tag: [t.labelName, t.tagName], color: lighterCyan },
    { tag: t.heading, color: lightBlue },
    { tag: t.strong, color: green, fontWeight: 'bold' },
    { tag: t.quote, color: darkerBlue, fontStyle: 'italic' },
    { tag: t.list, color: lightGreen },
    { tag: t.inserted, color: darkGreen },
    { tag: t.deleted, color: darkerRed },
    { tag: t.changed, color: lighterBlue, fontStyle: 'italic' },
    { tag: t.invalid, color: lighterGray },
  ],
}
