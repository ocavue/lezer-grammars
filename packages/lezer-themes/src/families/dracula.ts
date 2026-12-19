import { tags as t } from '@lezer/highlight'

import type { LezerThemeRule } from '../types.ts'

interface DraculaPalette {
  fg: string
  comment: string
  pink: string
  purple: string
  yellow: string
  cyan: string
  green: string
  orange: string
  red: string
}

export function createDraculaRules({
  fg,
  comment,
  pink,
  purple,
  yellow,
  cyan,
  green,
  orange,
  red,
}: DraculaPalette): LezerThemeRule[] {
  return [
    { tag: t.comment, color: comment },
    {
      tag: [
        t.keyword,
        t.operator,
        t.special(t.brace),
        t.function(t.punctuation),
        t.escape,
        t.labelName,
        t.tagName,
        t.annotation,
        t.processingInstruction,
        t.link,
      ],
      color: pink,
    },
    { tag: [t.self, t.special(t.variableName)], color: purple, fontStyle: 'italic' },
    {
      tag: [t.null, t.atom, t.literal, t.constant(t.variableName), t.standard(t.variableName)],
      color: purple,
    },
    { tag: t.derefOperator, color: fg },
    { tag: [t.string, t.regexp], color: yellow },
    { tag: t.url, color: cyan, textDecoration: 'underline' },
    {
      tag: [
        t.function(t.variableName),
        t.function(t.propertyName),
        t.macroName,
        t.monospace,
        t.inserted,
      ],
      color: green,
    },
    { tag: [t.standard(t.function(t.variableName)), t.className], color: cyan },
    { tag: [t.attributeName, t.constant(t.className)], color: green, fontStyle: 'italic' },
    { tag: [t.typeName, t.namespace], color: cyan, fontStyle: 'italic' },
    { tag: t.heading, color: purple, fontWeight: 'bold' },
    { tag: [t.emphasis, t.quote], color: yellow, fontStyle: 'italic' },
    { tag: t.strong, color: orange, fontWeight: 'bold' },
    { tag: t.strikethrough, textDecoration: 'line-through' },
    { tag: t.deleted, color: red },
    { tag: t.changed, color: orange },
    { tag: t.invalid, color: red, fontStyle: 'italic', textDecoration: 'underline' },
  ]
}
