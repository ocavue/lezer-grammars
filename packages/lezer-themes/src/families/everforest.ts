import { tags as t } from '@lezer/highlight'

import type { LezerThemeRule } from '../types.ts'

interface EverforestPalette {
  fg: string
  gray: string
  red: string
  blue: string
  aqua: string
  orange: string
  purple: string
  green: string
  yellow: string
}

export function createEverforestRules({
  fg,
  gray,
  red,
  blue,
  aqua,
  orange,
  purple,
  green,
  yellow,
}: EverforestPalette): LezerThemeRule[] {
  return [
    { tag: t.comment, color: gray, fontStyle: 'italic' },
    { tag: [t.keyword, t.function(t.operator), t.function(t.punctuation), t.deleted], color: red },
    { tag: [t.definitionKeyword, t.typeName, t.definition(t.className)], color: blue },
    {
      tag: [t.moduleKeyword, t.namespace, t.labelName, t.annotation, t.processingInstruction],
      color: aqua,
    },
    { tag: [t.modifier, t.operatorKeyword, t.unit, t.operator, t.tagName], color: orange },
    { tag: [t.self, t.null, t.atom, t.number, t.bool, t.color, t.link], color: purple },
    { tag: t.derefOperator, color: fg },
    {
      tag: [
        t.special(t.brace),
        t.attributeValue,
        t.escape,
        t.function(t.variableName),
        t.function(t.propertyName),
        t.macroName,
        t.inserted,
      ],
      color: green,
    },
    { tag: [t.string, t.regexp, t.attributeName, t.className], color: yellow },
    { tag: t.url, color: green, textDecoration: 'underline' },
    { tag: t.emphasis, fontStyle: 'italic' },
    { tag: t.strong, fontWeight: 'bold' },
    { tag: t.strikethrough, textDecoration: 'line-through' },
  ]
}
