import { tags as t } from '@lezer/highlight'

import type { LezerTheme } from '../types.ts'

const fg = '#a9b1d6'
const bg = '#1a1b26'
const comment = '#51597d'
const purple = '#bb9af7'
const property = '#7dcfff'
const darkPurple = '#9d7cd8'
const operator = '#89ddff'
const tag = '#f7768e'
const orange = '#ff9e64'
const bracket = '#9abdf5'
const pink = '#ba3c97'
const green = '#9ece6a'
const regexp = '#b4f9f8'
const link = '#73daca'
const variable = '#c0caf5'
const darkOrange = '#e0af68'
const func = '#7aa2f7'
const builtin = '#0db9d7'
const documentMeta = '#de5971'
const inserted = '#449dab'
const deleted = '#914c54'
const changed = '#6183bb'
const invalid = '#ff5370'

export const theme: LezerTheme = {
  name: 'tokyo-night',
  displayName: 'Tokyo Night',
  type: 'dark',
  fg,
  bg,
  rules: [
    { tag: t.comment, color: comment, fontStyle: 'italic' },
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
    { tag: [t.moduleKeyword, t.special(t.brace), t.propertyName], color: property },
    { tag: t.modifier, color: darkPurple, fontStyle: 'italic' },
    { tag: [t.operatorKeyword, t.operator, t.punctuation, t.escape, t.list], color: operator },
    { tag: [t.self, t.unit, t.special(t.variableName), t.tagName], color: tag },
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
    { tag: t.bracket, color: bracket },
    { tag: t.angleBracket, color: pink },
    { tag: t.string, color: green },
    { tag: t.regexp, color: regexp },
    { tag: t.url, color: link, textDecoration: 'underline' },
    {
      tag: [
        t.variableName,
        t.local(t.definition(t.variableName)),
        t.special(t.propertyName),
        t.special(t.definition(t.propertyName)),
        t.typeName,
        t.className,
        t.labelName,
        t.heading,
      ],
      color: variable,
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
      color: func,
    },
    {
      tag: [t.standard(t.function(t.variableName)), t.standard(t.typeName), t.namespace],
      color: builtin,
    },
    { tag: [t.definition(t.propertyName), t.meta, t.link], color: link },
    { tag: t.documentMeta, color: documentMeta },
    { tag: t.emphasis, color: variable, fontStyle: 'italic' },
    { tag: t.strong, color: variable, fontWeight: 'bold' },
    { tag: t.quote, fontStyle: 'italic' },
    { tag: t.contentSeparator, color: comment, fontWeight: 'bold' },
    { tag: t.inserted, color: inserted },
    { tag: t.deleted, color: deleted },
    { tag: t.changed, color: changed },
    { tag: t.invalid, color: invalid },
  ],
}
