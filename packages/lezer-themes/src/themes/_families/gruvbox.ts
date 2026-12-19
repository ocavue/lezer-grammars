import { tags as t } from '@lezer/highlight'

import type { LezerTheme } from '../../types.ts'

interface GruvboxPalette {
  fg: string
  bg: string
  gray: string
  red: string
  orange: string
  lightGreen: string
  green: string
  pink: string
  yellow: string
  lighterOrange: string
  lightOrange: string
  darkGreen: string
  darkOrange: string
  darkRed: string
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
    lightGreen,
    green,
    pink,
    yellow,
    lighterOrange,
    lightOrange,
    darkGreen,
    darkOrange,
    darkRed,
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
      { tag: [t.operatorKeyword, t.operator, t.tagName, t.monospace], color: lightGreen },
      {
        tag: [
          t.self,
          t.angleBracket,
          t.variableName,
          t.propertyName,
          t.special(t.definition(t.propertyName)),
        ],
        color: green,
      },
      { tag: [t.null, t.atom, t.literal, t.standard(t.variableName)], color: pink },
      { tag: [t.unit, t.string, t.inserted], color: yellow },
      { tag: [t.derefOperator, t.punctuation, t.list, t.contentSeparator], color: lighterOrange },
      { tag: t.docString, color: yellow, fontStyle: 'italic' },
      { tag: [t.url, t.link], color: pink, textDecoration: 'underline' },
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
        color: lightOrange,
      },
      { tag: t.special(t.propertyName), color: darkGreen },
      { tag: t.annotation, color: green, fontWeight: 'bold' },
      { tag: [t.heading, t.strong], color: orange, fontWeight: 'bold' },
      { tag: t.emphasis, fontStyle: 'italic' },
      { tag: t.deleted, color: darkOrange },
      { tag: t.invalid, color: darkRed },
    ],
  }
}
