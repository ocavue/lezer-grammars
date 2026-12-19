import { tags as t } from '@lezer/highlight'

import type { LezerTheme } from '../../types.ts'

interface EverforestPalette {
  fg: string
  bg: string
  gray: string
  red: string
  cyan: string
  green: string
  lightOrange: string
  pink: string
  darkGreen: string
  orange: string
}

export function createEverforestTheme(
  name: string,
  displayName: string,
  type: 'light' | 'dark',
  palette: EverforestPalette,
): LezerTheme {
  const { fg, bg, gray, red, cyan, green, lightOrange, pink, darkGreen, orange } = palette
  return {
    name,
    displayName,
    type,
    fg,
    bg,
    rules: [
      { tag: t.comment, color: gray, fontStyle: 'italic' },
      { tag: [t.keyword, t.function(t.operator), t.function(t.punctuation)], color: red },
      {
        tag: [
          t.definitionKeyword,
          t.special(t.propertyName),
          t.typeName,
          t.definition(t.className),
        ],
        color: cyan,
      },
      {
        tag: [t.moduleKeyword, t.namespace, t.labelName, t.annotation, t.processingInstruction],
        color: green,
      },
      { tag: [t.modifier, t.operatorKeyword, t.unit, t.operator, t.tagName], color: lightOrange },
      { tag: [t.self, t.null, t.atom, t.number, t.bool, t.color], color: pink },
      { tag: [t.derefOperator, t.special(t.definition(t.propertyName))], color: fg },
      {
        tag: [
          t.special(t.brace),
          t.escape,
          t.function(t.variableName),
          t.function(t.propertyName),
          t.macroName,
        ],
        color: darkGreen,
      },
      { tag: [t.string, t.regexp, t.url, t.attributeName, t.className, t.link], color: orange },
      { tag: t.docString, color: orange, fontStyle: 'italic' },
      { tag: t.emphasis, fontStyle: 'italic' },
      { tag: t.strong, fontWeight: 'bold' },
    ],
  }
}
