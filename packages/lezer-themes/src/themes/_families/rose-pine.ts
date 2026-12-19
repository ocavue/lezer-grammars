import { tags as t } from '@lezer/highlight'

import type { LezerTheme } from '../../types.ts'

interface RosePinePalette {
  fg: string
  bg: string
  muted: string
  pine: string
  rose: string
  subtle: string
  gold: string
  iris: string
  foam: string
  love: string
}

export function createRosePineTheme(
  name: string,
  displayName: string,
  type: 'light' | 'dark',
  palette: RosePinePalette,
): LezerTheme {
  const { fg, bg, muted, pine, rose, subtle, gold, iris, foam, love } = palette
  return {
    name,
    displayName,
    type,
    fg,
    bg,
    rules: [
      { tag: t.comment, color: muted, fontStyle: 'italic' },
      {
        tag: [
          t.keyword,
          t.operator,
          t.function(t.punctuation),
          t.literal,
          t.annotation,
          t.processingInstruction,
        ],
        color: pine,
      },
      { tag: t.self, color: pine, fontStyle: 'italic' },
      {
        tag: [
          t.null,
          t.atom,
          t.number,
          t.bool,
          t.function(t.definition(t.variableName)),
          t.function(t.definition(t.propertyName)),
          t.labelName,
        ],
        color: rose,
      },
      { tag: [t.punctuation, t.special(t.brace), t.list, t.contentSeparator], color: subtle },
      { tag: [t.bracket, t.url], color: fg },
      { tag: t.angleBracket, color: muted },
      { tag: [t.string, t.regexp, t.color, t.link], color: gold },
      {
        tag: [
          t.variableName,
          t.local(t.definition(t.variableName)),
          t.constant(t.definition(t.variableName)),
          t.propertyName,
        ],
        fontStyle: 'italic',
      },
      {
        tag: [t.definition(t.variableName), t.attributeName, t.constant(t.className)],
        color: iris,
        fontStyle: 'italic',
      },
      { tag: t.standard(t.variableName), color: foam, fontStyle: 'italic' },
      {
        tag: [
          t.function(t.variableName),
          t.special(t.definition(t.propertyName)),
          t.function(t.propertyName),
          t.className,
          t.macroName,
        ],
        color: rose,
        fontStyle: 'italic',
      },
      { tag: t.standard(t.function(t.variableName)), color: love, fontStyle: 'italic' },
      { tag: [t.typeName, t.definition(t.className), t.namespace, t.inserted], color: foam },
      { tag: t.heading, color: foam, fontWeight: 'bold' },
      { tag: t.strong, fontWeight: 'bold' },
      { tag: [t.deleted, t.invalid], color: love },
    ],
  }
}
