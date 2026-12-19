import { tags as t } from '@lezer/highlight'

import type { LezerTheme } from '../../types.ts'

interface CatppuccinPalette {
  fg: string
  bg: string
  darkerBlue: string
  purple: string
  red: string
  cyan: string
  green: string
  pink: string
  darkOrange: string
  blue: string
  lightRed: string
  orange: string
  darkBlue: string
}

export function createCatppuccinTheme(
  name: string,
  displayName: string,
  type: 'light' | 'dark',
  palette: CatppuccinPalette,
): LezerTheme {
  const {
    fg,
    bg,
    darkerBlue,
    purple,
    red,
    cyan,
    green,
    pink,
    darkOrange,
    blue,
    lightRed,
    orange,
    darkBlue,
  } = palette
  return {
    name,
    displayName,
    type,
    fg,
    bg,
    rules: [
      { tag: t.comment, color: darkerBlue, fontStyle: 'italic' },
      {
        tag: [t.keyword, t.function(t.operator), t.function(t.punctuation), t.standard(t.typeName)],
        color: purple,
      },
      { tag: [t.self, t.null, t.atom], color: red },
      { tag: [t.operator, t.angleBracket], color: cyan },
      { tag: [t.punctuation, t.list, t.contentSeparator], color: darkerBlue },
      { tag: [t.string, t.regexp], color: green },
      { tag: t.docString, color: green, fontStyle: 'italic' },
      { tag: [t.escape, t.quote], color: pink },
      {
        tag: [
          t.number,
          t.bool,
          t.constant(t.variableName),
          t.constant(t.definition(t.variableName)),
          t.annotation,
        ],
        color: darkOrange,
      },
      { tag: [t.url, t.labelName, t.tagName, t.link], color: blue },
      { tag: t.definition(t.variableName), color: lightRed, fontStyle: 'italic' },
      {
        tag: [
          t.function(t.variableName),
          t.function(t.definition(t.variableName)),
          t.function(t.propertyName),
          t.macroName,
        ],
        color: blue,
        fontStyle: 'italic',
      },
      {
        tag: [t.propertyName, t.typeName, t.className, t.namespace],
        color: orange,
        fontStyle: 'italic',
      },
      { tag: t.special(t.definition(t.propertyName)), color: fg },
      { tag: [t.attributeName, t.constant(t.className), t.processingInstruction], color: orange },
      { tag: t.emphasis, color: red, fontStyle: 'italic' },
      { tag: t.strong, color: red, fontWeight: 'bold' },
      { tag: t.strikethrough, color: darkBlue, textDecoration: 'line-through' },
    ],
  }
}
