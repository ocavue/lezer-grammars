import { tags as t } from '@lezer/highlight'

import type { LezerThemeRule } from '../types.ts'

interface CatppuccinPalette {
  fg: string
  overlay2: string
  mauve: string
  red: string
  teal: string
  green: string
  pink: string
  peach: string
  blue: string
  yellow: string
  subtext0: string
}

export function createCatppuccinRules(palette: CatppuccinPalette): LezerThemeRule[] {
  const { fg, overlay2, mauve, red, teal, green, pink, peach, blue, yellow, subtext0 } = palette
  return [
    { tag: t.comment, color: overlay2, fontStyle: 'italic' },
    {
      tag: [t.keyword, t.function(t.operator), t.function(t.punctuation), t.standard(t.typeName)],
      color: mauve,
    },
    { tag: [t.self, t.null, t.deleted], color: red },
    { tag: [t.atom, t.definition(t.propertyName), t.special(t.propertyName)], color: fg },
    { tag: [t.operator, t.angleBracket], color: teal },
    { tag: [t.punctuation, t.list, t.contentSeparator], color: overlay2 },
    { tag: [t.string, t.regexp, t.monospace, t.inserted], color: green },
    { tag: [t.escape, t.quote], color: pink },
    {
      tag: [t.number, t.bool, t.constant(t.definition(t.variableName)), t.annotation],
      color: peach,
    },
    { tag: [t.url, t.labelName, t.tagName, t.link], color: blue },
    {
      tag: [t.function(t.variableName), t.function(t.propertyName), t.macroName],
      color: blue,
      fontStyle: 'italic',
    },
    {
      tag: [t.propertyName, t.typeName, t.className, t.namespace],
      color: yellow,
      fontStyle: 'italic',
    },
    { tag: [t.attributeName, t.constant(t.className), t.processingInstruction], color: yellow },
    { tag: t.emphasis, color: red, fontStyle: 'italic' },
    { tag: t.strong, color: red, fontWeight: 'bold' },
    { tag: t.strikethrough, color: subtext0, textDecoration: 'line-through' },
  ]
}
