import { tags as t } from '@lezer/highlight'

import type { LezerTheme } from '../types.ts'

const fg = '#d6deeb'
const gray = '#637777'
const purple = '#c792ea'
const operator = '#7fdbca'
const nullRed = '#ff5874'
const func = '#82aaff'
const yellow = '#ffeb95'
const specialRed = '#d3423e'
const orange = '#ecc48d'
const regexp = '#5ca7e4'
const number = '#f78c6c'
const url = '#ff869a'
const green = '#c5e478'
const white = '#d7dbe0'
const property = '#baebe2'
const special = '#80cbc4'
const lightOrange = '#ffcb8b'
const tag = '#caece6'
const heading = '#82b1ff'
const quote = '#697098'
const lightGreen = '#d9f5dd'
const deleted = '#ef535090'
const changed = '#a2bffc'
const pureWhite = '#ffffff'

export const theme: LezerTheme = {
  name: 'night-owl',
  displayName: 'Night Owl',
  type: 'dark',
  fg,
  bg: '#011627',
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
      color: operator,
    },
    { tag: [t.null, t.bool], color: nullRed },
    {
      tag: [t.atom, t.constant(t.variableName), t.constant(t.definition(t.variableName))],
      color: func,
    },
    { tag: t.unit, color: yellow },
    { tag: t.special(t.brace), color: specialRed },
    { tag: t.string, color: orange },
    { tag: t.regexp, color: regexp },
    { tag: [t.escape, t.number], color: number },
    { tag: t.url, color: url, textDecoration: 'underline' },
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
    { tag: t.definition(t.variableName), color: white },
    {
      tag: [
        t.function(t.variableName),
        t.function(t.definition(t.variableName)),
        t.function(t.propertyName),
        t.macroName,
      ],
      color: func,
      fontStyle: 'italic',
    },
    { tag: t.propertyName, color: property },
    { tag: [t.special(t.propertyName), t.monospace], color: special },
    {
      tag: [t.attributeName, t.constant(t.className), t.inserted],
      color: green,
      fontStyle: 'italic',
    },
    { tag: t.className, color: lightOrange },
    { tag: [t.labelName, t.tagName], color: tag },
    { tag: t.heading, color: heading },
    { tag: t.strong, color: green, fontWeight: 'bold' },
    { tag: t.quote, color: quote, fontStyle: 'italic' },
    { tag: t.list, color: lightGreen },
    { tag: t.strikethrough, textDecoration: 'line-through' },
    { tag: t.deleted, color: deleted, fontStyle: 'italic' },
    { tag: t.changed, color: changed, fontStyle: 'italic' },
    { tag: t.invalid, color: pureWhite },
  ],
}
