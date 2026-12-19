import { tags as t } from '@lezer/highlight'

import type { LezerThemeRule } from '../types.ts'

interface VitessePalette {
  comment: string
  keyword: string
  operator: string
  literal: string
  punctuation: string
  string: string
  regexp: string
  number: string
  url: string
  variable: string
  yellow: string
  func: string
  typeCyan: string
  heading: string
  quote: string
  separator: string
  inserted: string
  deleted: string
  changed: string
}

export function createVitesseRules({
  comment,
  keyword,
  operator,
  literal,
  punctuation,
  string,
  regexp,
  number,
  url,
  variable,
  yellow,
  func,
  typeCyan,
  heading,
  quote,
  separator,
  inserted,
  deleted,
  changed,
}: VitessePalette): LezerThemeRule[] {
  return [
    { tag: t.comment, color: comment },
    {
      tag: [t.keyword, t.special(t.brace), t.bool, t.tagName, t.processingInstruction],
      color: keyword,
    },
    {
      tag: [t.definitionKeyword, t.modifier, t.operatorKeyword, t.unit, t.operator, t.annotation],
      color: operator,
    },
    { tag: [t.self, t.literal, t.special(t.variableName)], color: literal },
    {
      tag: [t.derefOperator, t.updateOperator, t.definitionOperator, t.punctuation, t.list],
      color: punctuation,
    },
    { tag: [t.string, t.link], color: string },
    { tag: t.regexp, color: regexp },
    { tag: t.number, color: number },
    { tag: t.url, color: url, textDecoration: 'underline' },
    {
      tag: [
        t.variableName,
        t.propertyName,
        t.special(t.definition(t.propertyName)),
        t.constant(t.className),
      ],
      color: variable,
    },
    {
      tag: [
        t.standard(t.variableName),
        t.standard(t.function(t.variableName)),
        t.definition(t.propertyName),
      ],
      color: yellow,
    },
    {
      tag: [
        t.function(t.variableName),
        t.function(t.propertyName),
        t.function(t.definition(t.propertyName)),
        t.className,
        t.namespace,
        t.macroName,
        t.labelName,
      ],
      color: func,
    },
    { tag: t.typeName, color: typeCyan },
    { tag: t.heading, color: heading, fontWeight: 'bold' },
    { tag: t.emphasis, fontStyle: 'italic' },
    { tag: t.strong, fontWeight: 'bold' },
    { tag: t.quote, color: quote },
    { tag: t.monospace, color: heading },
    { tag: t.strikethrough, textDecoration: 'line-through' },
    { tag: t.contentSeparator, color: separator, fontWeight: 'bold' },
    { tag: t.inserted, color: inserted },
    { tag: t.deleted, color: deleted },
    { tag: t.changed, color: changed },
    { tag: t.invalid, color: deleted, fontStyle: 'italic' },
  ]
}
