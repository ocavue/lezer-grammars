import { tags as t } from '@lezer/highlight'

import type { LezerThemeRule } from '../types.ts'

interface MaterialThemePalette {
  fg: string
  gray: string
  cyan: string
  purple: string
  orange: string
  green: string
  pink: string
  red: string
  blue: string
  yellow: string
}

export function createMaterialThemeRules({
  fg,
  gray,
  cyan,
  purple,
  orange,
  green,
  pink,
  red,
  blue,
  yellow,
}: MaterialThemePalette): LezerThemeRule[] {
  return [
    { tag: t.comment, color: gray, fontStyle: 'italic' },
    { tag: [t.keyword, t.processingInstruction, t.quote], color: cyan, fontStyle: 'italic' },
    {
      tag: [
        t.definitionKeyword,
        t.modifier,
        t.function(t.operator),
        t.function(t.punctuation),
        t.attributeName,
        t.constant(t.className),
        t.annotation,
      ],
      color: purple,
    },
    {
      tag: [
        t.operatorKeyword,
        t.null,
        t.atom,
        t.operator,
        t.punctuation,
        t.meta,
        t.list,
        t.contentSeparator,
      ],
      color: cyan,
    },
    { tag: t.self, color: fg },
    { tag: [t.unit, t.number], color: orange },
    { tag: [t.string, t.regexp, t.link, t.monospace, t.inserted], color: green },
    { tag: t.bool, color: pink },
    { tag: t.url, color: red, textDecoration: 'underline' },
    { tag: [t.function(t.variableName), t.function(t.propertyName), t.macroName], color: blue },
    { tag: [t.typeName, t.className, t.labelName, t.heading], color: yellow },
    { tag: t.namespace, color: yellow, fontStyle: 'italic' },
    { tag: [t.tagName, t.deleted], color: red },
    { tag: t.emphasis, color: red, fontStyle: 'italic' },
    { tag: t.strong, color: red, fontWeight: 'bold' },
    { tag: t.strikethrough, textDecoration: 'line-through' },
  ]
}
