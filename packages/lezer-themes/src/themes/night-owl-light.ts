import { tags as t } from '@lezer/highlight'

import type { LezerTheme } from '../types.ts'

const fg = '#403f53'
const bg = '#fbfbfb'
const lighterBlue = '#989fb1'
const purple = '#994cc3'
const cyan = '#0c969b'
const red = '#bc5454'
const blue = '#4876d6'
const pink = '#aa0982'
const lightRed = '#d3423e'
const lighterRed = '#c96765'
const lightBlue = '#5ca7e4'
const lightRed3 = '#ff869a'
const gray = '#111111'
const darkBlue = '#697098'
const lightestRedAlpha = '#ef535090'
const lightestBlue = '#a2bffc'

export const theme: LezerTheme = {
  name: 'night-owl-light',
  displayName: 'Night Owl Light',
  type: 'light',
  fg,
  bg,
  rules: [
    { tag: t.comment, color: lighterBlue, fontStyle: 'italic' },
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
    { tag: [t.null, t.bool], color: red },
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
      color: blue,
    },
    { tag: [t.unit, t.escape, t.number], color: pink },
    { tag: t.special(t.brace), color: lightRed },
    { tag: [t.string, t.invalid], color: lighterRed },
    { tag: t.regexp, color: lightBlue },
    { tag: t.url, color: lightRed3 },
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
      color: blue,
      fontStyle: 'italic',
    },
    { tag: [t.className, t.list], color: gray },
    { tag: t.strong, color: blue, fontWeight: 'bold' },
    { tag: t.quote, color: darkBlue, fontStyle: 'italic' },
    { tag: t.deleted, color: lightestRedAlpha, fontStyle: 'italic' },
    { tag: t.changed, color: lightestBlue, fontStyle: 'italic' },
  ],
}
