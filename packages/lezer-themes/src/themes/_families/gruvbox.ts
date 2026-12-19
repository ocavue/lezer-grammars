import { tags as t } from '@lezer/highlight'

import type { LezerTheme } from '../../types.ts'

interface GruvboxPalette {
  fg: string
  bg: string
  gray: string
  red: string
  orange: string
  aqua: string
  blue: string
  purple: string
  green: string
  orange2: string
  yellow: string
  darkOrange: string
  red2: string
}

export function createGruvboxTheme(
  name: string,
  displayName: string,
  type: 'light' | 'dark',
  palette: GruvboxPalette,
): LezerTheme {
  const {
    fg,
    bg,
    gray,
    red,
    orange,
    aqua,
    blue,
    purple,
    green,
    orange2,
    yellow,
    darkOrange,
    red2,
  } = palette
  return {
    name,
    displayName,
    type,
    fg,
    bg,
    rules: [
      { tag: t.comment, color: gray, fontStyle: 'italic' },
      { tag: [t.keyword, t.logicOperator], color: red },
      {
        tag: [
          t.definitionKeyword,
          t.modifier,
          t.function(t.operator),
          t.function(t.punctuation),
          t.regexp,
          t.meta,
          t.changed,
        ],
        color: orange,
      },
      { tag: [t.operatorKeyword, t.operator, t.monospace], color: aqua },
      { tag: [t.self, t.angleBracket, t.variableName, t.propertyName], color: blue },
      { tag: [t.null, t.atom, t.literal, t.standard(t.variableName)], color: purple },
      { tag: [t.unit, t.string, t.inserted], color: green },
      { tag: [t.derefOperator, t.punctuation, t.list, t.contentSeparator], color: orange2 },
      { tag: [t.url, t.link], color: purple, textDecoration: 'underline' },
      {
        tag: [
          t.function(t.variableName),
          t.function(t.propertyName),
          t.attributeName,
          t.typeName,
          t.className,
          t.namespace,
          t.macroName,
          t.labelName,
        ],
        color: yellow,
      },
      { tag: t.tagName, color: aqua, fontWeight: 'bold' },
      { tag: t.annotation, color: blue, fontWeight: 'bold' },
      { tag: [t.heading, t.strong], color: orange, fontWeight: 'bold' },
      { tag: t.emphasis, fontStyle: 'italic' },
      { tag: t.deleted, color: darkOrange },
      { tag: t.invalid, color: red2 },
    ],
  }
}
