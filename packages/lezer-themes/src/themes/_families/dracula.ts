import { tags as t } from '@lezer/highlight'

import type { LezerTheme } from '../../types.ts'

interface DraculaPalette {
  fg: string
  bg: string
  gray: string
  pink: string
  purple: string
  yellow: string
  cyan: string
  orange: string
  green: string
  red: string
}

export function createDraculaTheme(
  name: string,
  displayName: string,
  type: 'light' | 'dark',
  palette: DraculaPalette,
): LezerTheme {
  const { fg, bg, gray, pink, purple, yellow, cyan, orange, green, red } = palette
  return {
    name,
    displayName,
    type,
    fg,
    bg,
    rules: [
      { tag: t.comment, color: gray },
      {
        tag: [
          t.keyword,
          t.operator,
          t.function(t.punctuation),
          t.escape,
          t.labelName,
          t.tagName,
          t.annotation,
          t.processingInstruction,
        ],
        color: pink,
      },
      { tag: [t.self, t.special(t.variableName)], color: purple, fontStyle: 'italic' },
      {
        tag: [
          t.null,
          t.atom,
          t.literal,
          t.constant(t.variableName),
          t.constant(t.definition(t.variableName)),
          t.standard(t.variableName),
        ],
        color: purple,
      },
      { tag: [t.string, t.regexp], color: yellow },
      { tag: [t.url, t.link], color: cyan, textDecoration: 'underline' },
      { tag: t.definition(t.variableName), color: orange, fontStyle: 'italic' },
      {
        tag: [t.local(t.definition(t.variableName)), t.special(t.definition(t.propertyName))],
        color: fg,
      },
      {
        tag: [
          t.function(t.variableName),
          t.function(t.definition(t.variableName)),
          t.function(t.propertyName),
          t.macroName,
          t.monospace,
          t.inserted,
        ],
        color: green,
      },
      {
        tag: [t.standard(t.function(t.variableName)), t.special(t.propertyName), t.className],
        color: cyan,
      },
      { tag: [t.attributeName, t.constant(t.className)], color: green, fontStyle: 'italic' },
      { tag: [t.typeName, t.namespace], color: cyan, fontStyle: 'italic' },
      { tag: t.heading, color: purple, fontWeight: 'bold' },
      { tag: [t.emphasis, t.quote], color: yellow, fontStyle: 'italic' },
      { tag: t.strong, color: orange, fontWeight: 'bold' },
      { tag: t.deleted, color: red },
      { tag: t.changed, color: orange },
      { tag: t.invalid, color: red, fontStyle: 'italic', textDecoration: 'underline' },
    ],
  }
}
