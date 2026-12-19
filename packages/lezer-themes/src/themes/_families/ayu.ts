import { tags as t } from '@lezer/highlight'

import type { LezerTheme } from '../../types.ts'

interface AyuPalette {
  fg: string
  bg: string
  gray: string
  orange: string
  lighterOrange: string
  blue: string
  purple: string
  lightGrayAlpha: string
  lightBlueAlpha: string
  green: string
  cyan: string
  lightOrange: string
  red: string
  lighterBlue: string
  lightestOrange: string
  darkGreen: string
  darkRed: string
  lightestBlue: string
  darkerRed: string
}

export function createAyuTheme(
  name: string,
  displayName: string,
  type: 'light' | 'dark',
  palette: AyuPalette,
): LezerTheme {
  const {
    fg,
    bg,
    gray,
    orange,
    lighterOrange,
    blue,
    purple,
    lightGrayAlpha,
    lightBlueAlpha,
    green,
    cyan,
    lightOrange,
    red,
    lighterBlue,
    lightestOrange,
    darkGreen,
    darkRed,
    lightestBlue,
    darkerRed,
  } = palette
  return {
    name,
    displayName,
    type,
    fg,
    bg,
    rules: [
      { tag: t.comment, color: gray, fontStyle: 'italic' },
      {
        tag: [
          t.keyword,
          t.function(t.operator),
          t.special(t.brace),
          t.function(t.punctuation),
          t.processingInstruction,
        ],
        color: orange,
      },
      { tag: [t.operatorKeyword, t.operator], color: lighterOrange },
      {
        tag: [t.self, t.standard(t.variableName), t.special(t.variableName)],
        color: blue,
        fontStyle: 'italic',
      },
      { tag: [t.null, t.number, t.bool, t.definition(t.variableName)], color: purple },
      { tag: t.atom, color: purple, fontStyle: 'italic' },
      { tag: t.separator, color: lightGrayAlpha },
      { tag: t.angleBracket, color: lightBlueAlpha },
      { tag: t.string, color: green },
      { tag: t.docString, color: green, fontStyle: 'italic' },
      { tag: [t.regexp, t.escape, t.constant(t.className)], color: cyan },
      { tag: [t.url, t.link], color: blue, textDecoration: 'underline' },
      { tag: t.color, color: lighterOrange, fontStyle: 'italic' },
      {
        tag: [
          t.local(t.definition(t.variableName)),
          t.constant(t.definition(t.variableName)),
          t.special(t.definition(t.propertyName)),
        ],
        color: fg,
      },
      { tag: t.constant(t.variableName), fontStyle: 'italic' },
      {
        tag: [
          t.function(t.variableName),
          t.function(t.definition(t.variableName)),
          t.function(t.propertyName),
          t.attributeName,
          t.macroName,
        ],
        color: lightOrange,
      },
      { tag: t.standard(t.function(t.variableName)), color: red },
      {
        tag: [t.special(t.propertyName), t.standard(t.typeName), t.tagName, t.documentMeta],
        color: blue,
      },
      { tag: [t.typeName, t.className, t.namespace, t.labelName], color: lighterBlue },
      { tag: t.annotation, color: lightestOrange },
      { tag: t.heading, color: green, fontWeight: 'bold' },
      { tag: t.emphasis, color: red, fontStyle: 'italic' },
      { tag: t.strong, color: red, fontWeight: 'bold' },
      { tag: t.quote, color: cyan, fontStyle: 'italic' },
      { tag: t.contentSeparator, color: gray, fontWeight: 'bold' },
      { tag: t.inserted, color: darkGreen },
      { tag: t.deleted, color: darkRed },
      { tag: t.changed, color: lightestBlue },
      { tag: t.invalid, color: darkerRed },
    ],
  }
}
