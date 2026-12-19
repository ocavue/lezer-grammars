import { tags as t } from '@lezer/highlight'

import type { LezerThemeRule } from '../types.ts'

interface MaterialThemePalette {
  fg: string
  gray: string
  blue: string
  purple: string
  number: string
  green: string
  bool: string
  tag: string
  darkBlue: string
  orange: string
}

export function createMaterialThemeRules(palette: MaterialThemePalette): LezerThemeRule[] {
  const { fg, gray, blue, purple, number, green, bool, tag, darkBlue, orange } = palette
  return [
    { tag: t.comment, color: gray, fontStyle: 'italic' },
    { tag: [t.keyword, t.processingInstruction, t.quote], color: blue, fontStyle: 'italic' },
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
      color: blue,
    },
    { tag: t.self, color: fg },
    { tag: [t.unit, t.number], color: number },
    { tag: [t.string, t.regexp, t.link, t.monospace, t.inserted], color: green },
    { tag: t.bool, color: bool },
    { tag: t.url, color: tag, textDecoration: 'underline' },
    { tag: [t.function(t.variableName), t.function(t.propertyName), t.macroName], color: darkBlue },
    { tag: [t.typeName, t.className, t.labelName, t.heading], color: orange },
    { tag: t.namespace, color: orange, fontStyle: 'italic' },
    { tag: [t.tagName, t.deleted], color: tag },
    { tag: t.emphasis, color: tag, fontStyle: 'italic' },
    { tag: t.strong, color: tag, fontWeight: 'bold' },
  ]
}
