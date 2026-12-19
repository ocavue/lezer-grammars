import { tags as t } from '@lezer/highlight'

import type { LezerTheme } from '../../types.ts'

interface EverforestPalette {
  fg: string
  bg: string
  gray: string
  red: string
  cyan: string
  lightGreen: string
  orange: string
  pink: string
  green: string
  darkOrange: string
}

export function createEverforestTheme(
  name: string,
  displayName: string,
  type: 'light' | 'dark',
  palette: EverforestPalette,
): LezerTheme {
  const { fg, bg, gray, red, cyan, lightGreen, orange, pink, green, darkOrange } = palette
  return {
    name,
    displayName,
    type,
    fg,
    bg,
    rules: [
      { tag: t.comment, color: gray, fontStyle: 'italic' },
      {
        tag: [t.keyword, t.function(t.operator), t.function(t.punctuation), t.deleted],
        color: red,
      },
      { tag: [t.definitionKeyword, t.typeName, t.definition(t.className)], color: cyan },
      {
        tag: [t.moduleKeyword, t.namespace, t.labelName, t.annotation, t.processingInstruction],
        color: lightGreen,
      },
      { tag: [t.modifier, t.operatorKeyword, t.unit, t.operator, t.tagName], color: orange },
      { tag: [t.self, t.null, t.atom, t.number, t.bool, t.color, t.link], color: pink },
      { tag: t.derefOperator, color: fg },
      {
        tag: [
          t.special(t.brace),
          t.attributeValue,
          t.escape,
          t.function(t.variableName),
          t.function(t.propertyName),
          t.macroName,
          t.inserted,
        ],
        color: green,
      },
      { tag: [t.string, t.regexp, t.attributeName, t.className], color: darkOrange },
      { tag: t.url, color: green, textDecoration: 'underline' },
      { tag: t.emphasis, fontStyle: 'italic' },
      { tag: t.strong, fontWeight: 'bold' },
    ],
  }
}
