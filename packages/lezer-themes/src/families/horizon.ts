import { tags as t } from '@lezer/highlight'

import type { LezerThemeRule } from '../types.ts'

interface HorizonPalette {
  fg: string
  gray: string
  purple: string
  typeOrange: string
  attribute: string
  angleBracket: string
  string: string
  cyan: string
  variable: string
  quote: string
}

export function createHorizonRules({
  fg,
  gray,
  purple,
  typeOrange,
  attribute,
  angleBracket,
  string,
  cyan,
  variable,
  quote,
}: HorizonPalette): LezerThemeRule[] {
  return [
    { tag: t.comment, color: gray, fontStyle: 'italic' },
    {
      tag: [
        t.keyword,
        t.logicOperator,
        t.function(t.operator),
        t.special(t.brace),
        t.function(t.punctuation),
        t.annotation,
        t.processingInstruction,
      ],
      color: purple,
    },
    { tag: t.operatorKeyword, color: fg },
    { tag: [t.self, t.special(t.variableName)], color: typeOrange, fontStyle: 'italic' },
    {
      tag: [t.null, t.atom, t.unit, t.literal, t.attributeName, t.link, t.monospace, t.list],
      color: attribute,
    },
    { tag: t.angleBracket, color: angleBracket },
    { tag: [t.string, t.url, t.constant(t.className)], color: string },
    {
      tag: [
        t.escape,
        t.function(t.variableName),
        t.function(t.definition(t.variableName)),
        t.function(t.propertyName),
        t.macroName,
      ],
      color: cyan,
    },
    { tag: [t.color, t.typeName, t.className, t.namespace, t.labelName], color: typeOrange },
    {
      tag: [
        t.variableName,
        t.local(t.definition(t.variableName)),
        t.constant(t.definition(t.variableName)),
        t.propertyName,
        t.tagName,
        t.heading,
      ],
      color: variable,
    },
    {
      tag: [t.definition(t.variableName), t.standard(t.variableName)],
      color: variable,
      fontStyle: 'italic',
    },
    { tag: t.emphasis, color: cyan, fontStyle: 'italic' },
    { tag: t.strong, color: purple, fontWeight: 'bold' },
    { tag: t.quote, color: quote, fontStyle: 'italic' },
    { tag: t.strikethrough, textDecoration: 'line-through' },
  ]
}
