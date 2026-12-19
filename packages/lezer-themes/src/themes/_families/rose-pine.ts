import { tags as t } from '@lezer/highlight'

import type { LezerTheme } from '../../types.ts'

interface RosePinePalette {
  fg: string
  bg: string
  lightGray: string
  blue: string
  red: string
  gray: string
  orange: string
  purple: string
  cyan: string
  pink: string
}

export function createRosePineTheme(
  name: string,
  displayName: string,
  type: 'light' | 'dark',
  palette: RosePinePalette,
): LezerTheme {
  const { fg, bg, lightGray, blue, red, gray, orange, purple, cyan, pink } = palette
  return {
    name,
    displayName,
    type,
    fg,
    bg,
    rules: [
      { tag: t.comment, color: lightGray, fontStyle: 'italic' },
      {
        tag: [
          t.keyword,
          t.operator,
          t.function(t.punctuation),
          t.literal,
          t.annotation,
          t.processingInstruction,
        ],
        color: blue,
      },
      { tag: t.self, color: blue, fontStyle: 'italic' },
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
        color: red,
      },
      { tag: [t.punctuation, t.special(t.brace), t.list, t.contentSeparator], color: gray },
      { tag: t.bracket, color: fg },
      { tag: t.angleBracket, color: lightGray },
      { tag: [t.string, t.regexp, t.url, t.color, t.link], color: orange },
      { tag: t.docString, color: orange, fontStyle: 'italic' },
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
        color: purple,
        fontStyle: 'italic',
      },
      { tag: t.standard(t.variableName), color: cyan, fontStyle: 'italic' },
      {
        tag: [
          t.function(t.variableName),
          t.special(t.definition(t.propertyName)),
          t.function(t.propertyName),
          t.className,
          t.macroName,
        ],
        color: red,
        fontStyle: 'italic',
      },
      { tag: t.standard(t.function(t.variableName)), color: pink, fontStyle: 'italic' },
      {
        tag: [t.special(t.propertyName), t.typeName, t.definition(t.className), t.namespace],
        color: cyan,
      },
      { tag: t.heading, color: cyan, fontWeight: 'bold' },
      { tag: t.invalid, color: pink },
    ],
  }
}
