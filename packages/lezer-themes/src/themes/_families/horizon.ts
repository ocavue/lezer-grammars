import { tags as t } from '@lezer/highlight'

import type { LezerTheme } from '../../types.ts'

interface HorizonPalette {
  fg: string
  bg: string
  grayAlpha: string
  purple: string
  orange: string
  lighterRed: string
  lightRedAlpha: string
  darkOrange: string
  cyan: string
  red: string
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
    lighterRed,
    lightRedAlpha,
    darkOrange,
    cyan,
    red,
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
        tag: [t.null, t.atom, t.unit, t.literal, t.attributeName, t.monospace, t.list],
        color: lighterRed,
      },
      { tag: t.angleBracket, color: lightRedAlpha },
      { tag: [t.string, t.url, t.constant(t.className), t.link], color: darkOrange },
      { tag: t.docString, color: darkOrange, fontStyle: 'italic' },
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
        color: red,
      },
      {
        tag: [t.definition(t.variableName), t.standard(t.variableName)],
        color: red,
        fontStyle: 'italic',
      },
      { tag: t.emphasis, color: cyan, fontStyle: 'italic' },
      { tag: t.strong, color: purple, fontWeight: 'bold' },
      { tag: t.quote, color: darkerOrangeAlpha, fontStyle: 'italic' },
    ],
  }
}
