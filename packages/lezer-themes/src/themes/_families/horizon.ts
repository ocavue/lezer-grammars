import { tags as t } from '@lezer/highlight'

import type { LezerTheme } from '../../types.ts'

interface HorizonPalette {
  fg: string
  bg: string
  grayAlpha: string
  purple: string
  orange: string
  red: string
  darkRedAlpha: string
  darkOrange: string
  cyan: string
  darkerRed: string
  darkerOrangeAlpha: string
}

export function createHorizonTheme(
  name: string,
  displayName: string,
  type: 'light' | 'dark',
  palette: HorizonPalette,
): LezerTheme {
  const {
    fg,
    bg,
    grayAlpha,
    purple,
    orange,
    red,
    darkRedAlpha,
    darkOrange,
    cyan,
    darkerRed,
    darkerOrangeAlpha,
  } = palette
  return {
    name,
    displayName,
    type,
    fg,
    bg,
    rules: [
      { tag: t.comment, color: grayAlpha, fontStyle: 'italic' },
      {
        tag: [
          t.keyword,
          t.logicOperator,
          t.function(t.operator),
          t.special(t.brace),
          t.function(t.punctuation),
          t.annotation,
          t.processingInstruction,
        ],
        color: purple,
      },
      { tag: t.operatorKeyword, color: fg },
      { tag: [t.self, t.special(t.variableName)], color: orange, fontStyle: 'italic' },
      {
        tag: [t.null, t.atom, t.unit, t.literal, t.attributeName, t.link, t.monospace, t.list],
        color: red,
      },
      { tag: t.angleBracket, color: darkRedAlpha },
      { tag: [t.string, t.url, t.constant(t.className)], color: darkOrange },
      {
        tag: [
          t.escape,
          t.function(t.variableName),
          t.function(t.definition(t.variableName)),
          t.function(t.propertyName),
          t.macroName,
        ],
        color: cyan,
      },
      { tag: [t.color, t.typeName, t.className, t.namespace, t.labelName], color: orange },
      {
        tag: [
          t.variableName,
          t.local(t.definition(t.variableName)),
          t.constant(t.definition(t.variableName)),
          t.propertyName,
          t.tagName,
          t.heading,
        ],
        color: darkerRed,
      },
      {
        tag: [t.definition(t.variableName), t.standard(t.variableName)],
        color: darkerRed,
        fontStyle: 'italic',
      },
      { tag: t.emphasis, color: cyan, fontStyle: 'italic' },
      { tag: t.strong, color: purple, fontWeight: 'bold' },
      { tag: t.quote, color: darkerOrangeAlpha, fontStyle: 'italic' },
    ],
  }
}
