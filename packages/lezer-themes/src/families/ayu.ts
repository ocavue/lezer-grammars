import { tags as t } from '@lezer/highlight'

import type { LezerThemeRule } from '../types.ts'

interface AyuPalette {
  fg: string
  gray: string
  keyword: string
  operator: string
  tag: string
  purple: string
  lightGray: string
  angleBracket: string
  green: string
  cyan: string
  func: string
  builtin: string
  typeBlue: string
  annotation: string
  darkGreen: string
  deleted: string
  changed: string
  invalid: string
}

export function createAyuRules(palette: AyuPalette): LezerThemeRule[] {
  const {
    fg,
    gray,
    keyword,
    operator,
    tag,
    purple,
    lightGray,
    angleBracket,
    green,
    cyan,
    func,
    builtin,
    typeBlue,
    annotation,
    darkGreen,
    deleted,
    changed,
    invalid,
  } = palette
  return [
    { tag: t.comment, color: gray, fontStyle: 'italic' },
    {
      tag: [
        t.keyword,
        t.function(t.operator),
        t.special(t.brace),
        t.function(t.punctuation),
        t.processingInstruction,
      ],
      color: keyword,
    },
    { tag: [t.operatorKeyword, t.operator], color: operator },
    {
      tag: [t.self, t.standard(t.variableName), t.special(t.variableName)],
      color: tag,
      fontStyle: 'italic',
    },
    { tag: [t.null, t.number, t.bool], color: purple },
    { tag: t.atom, color: purple, fontStyle: 'italic' },
    { tag: t.separator, color: lightGray },
    { tag: t.angleBracket, color: angleBracket },
    { tag: t.string, color: green },
    { tag: [t.regexp, t.escape, t.constant(t.className)], color: cyan },
    { tag: t.url, color: tag, textDecoration: 'underline' },
    { tag: t.color, color: operator, fontStyle: 'italic' },
    { tag: t.constant(t.variableName), fontStyle: 'italic' },
    { tag: t.constant(t.definition(t.variableName)), color: fg },
    {
      tag: [t.function(t.variableName), t.function(t.propertyName), t.attributeName, t.macroName],
      color: func,
    },
    { tag: t.standard(t.function(t.variableName)), color: builtin },
    { tag: [t.typeName, t.className, t.namespace, t.labelName], color: typeBlue },
    { tag: [t.standard(t.typeName), t.tagName, t.documentMeta, t.link], color: tag },
    { tag: t.annotation, color: annotation },
    { tag: t.heading, color: green, fontWeight: 'bold' },
    { tag: t.emphasis, color: builtin, fontStyle: 'italic' },
    { tag: t.strong, color: builtin, fontWeight: 'bold' },
    { tag: t.quote, color: cyan, fontStyle: 'italic' },
    { tag: t.contentSeparator, color: gray, fontWeight: 'bold' },
    { tag: t.inserted, color: darkGreen },
    { tag: t.deleted, color: deleted },
    { tag: t.changed, color: changed },
    { tag: t.invalid, color: invalid },
  ]
}
