import { tags as t } from '@lezer/highlight'

import type { LezerTheme } from '../types.ts'

const fg = '#403f53'
const comment = '#989fb1'
const purple = '#994cc3'
const cyan = '#0c969b'
const nullRed = '#bc5454'
const variable = '#4876d6'
const pink = '#aa0982'
const special = '#d3423e'
const string = '#c96765'
const regexp = '#5ca7e4'
const url = '#ff869a'
const black = '#111111'
const quote = '#697098'
const deleted = '#ef535090'
const changed = '#a2bffc'

export const theme: LezerTheme = {
  name: 'night-owl-light',
  displayName: 'Night Owl Light',
  type: 'light',
  fg,
  bg: '#fbfbfb',
  rules: [
    { tag: t.comment, color: comment, fontStyle: 'italic' },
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
        t.angleBracket,
        t.function(t.punctuation),
        t.labelName,
        t.tagName,
        t.meta,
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
        t.color,
        t.standard(t.variableName),
        t.special(t.variableName),
        t.propertyName,
      ],
      color: cyan,
    },
    { tag: [t.null, t.bool], color: nullRed },
    {
      tag: [
        t.atom,
        t.special(t.string),
        t.variableName,
        t.local(t.definition(t.variableName)),
        t.constant(t.definition(t.variableName)),
        t.standard(t.function(t.variableName)),
        t.special(t.definition(t.propertyName)),
        t.typeName,
        t.heading,
        t.monospace,
      ],
      color: variable,
    },
    { tag: [t.unit, t.escape, t.number], color: pink },
    { tag: t.special(t.brace), color: special },
    { tag: [t.string, t.invalid], color: string },
    { tag: t.regexp, color: regexp },
    { tag: t.url, color: url },
    { tag: t.definition(t.variableName), color: fg },
    {
      tag: [
        t.function(t.variableName),
        t.function(t.definition(t.variableName)),
        t.function(t.propertyName),
        t.attributeName,
        t.constant(t.className),
        t.macroName,
        t.inserted,
      ],
      color: variable,
      fontStyle: 'italic',
    },
    { tag: [t.className, t.list], color: black },
    { tag: t.strong, color: variable, fontWeight: 'bold' },
    { tag: t.quote, color: quote, fontStyle: 'italic' },
    { tag: t.strikethrough, textDecoration: 'line-through' },
    { tag: t.deleted, color: deleted, fontStyle: 'italic' },
    { tag: t.changed, color: changed, fontStyle: 'italic' },
  ],
}
