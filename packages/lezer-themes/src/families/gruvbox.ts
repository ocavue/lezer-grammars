import { tags as t } from '@lezer/highlight'

import type { LezerThemeRule } from '../types.ts'

interface GruvboxPalette {
  gray: string
  red: string
  orange: string
  aqua: string
  blue: string
  purple: string
  green: string
  orangeOrange: string
  yellow: string
  darkOrange: string
  redRed: string
}

export function createGruvboxRules(palette: GruvboxPalette): LezerThemeRule[] {
  const { gray, red, orange, aqua, blue, purple, green, orangeOrange, yellow, darkOrange, redRed } =
    palette
  return [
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
    { tag: [t.derefOperator, t.punctuation, t.list, t.contentSeparator], color: orangeOrange },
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
    { tag: t.invalid, color: redRed },
  ]
}
