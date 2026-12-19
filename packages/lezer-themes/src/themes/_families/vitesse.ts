import { tags as t } from '@lezer/highlight'

import type { LezerTheme } from '../../types.ts'

interface VitessePalette {
  fg: string
  bg: string
  lightGrayAlpha: string
  green: string
  red: string
  lightOrange: string
  gray: string
  lightRed: string
  darkOrange: string
  darkCyan: string
  orange: string
  yellow: string
  lightGreen: string
  cyan: string
  lightCyan: string
  blue: string
  lighterGreen: string
  lighterRed: string
  lighterOrange: string
}

export function createVitesseTheme(
  name: string,
  displayName: string,
  type: 'light' | 'dark',
  palette: VitessePalette,
): LezerTheme {
  const {
    fg,
    bg,
    lightGrayAlpha,
    green,
    red,
    lightOrange,
    gray,
    lightRed,
    darkOrange,
    darkCyan,
    orange,
    yellow,
    lightGreen,
    cyan,
    lightCyan,
    blue,
    lighterGreen,
    lighterRed,
    lighterOrange,
  } = palette
  return {
    name,
    displayName,
    type,
    fg,
    bg,
    rules: [
      { tag: t.comment, color: lightGrayAlpha },
      {
        tag: [
          t.keyword,
          t.special(t.brace),
          t.bool,
          t.tagName,
          t.processingInstruction,
          t.monospace,
        ],
        color: green,
      },
      {
        tag: [
          t.definitionKeyword,
          t.modifier,
          t.operatorKeyword,
          t.null,
          t.unit,
          t.operator,
          t.annotation,
        ],
        color: red,
      },
      { tag: [t.self, t.literal, t.special(t.variableName)], color: lightOrange },
      {
        tag: [t.derefOperator, t.updateOperator, t.definitionOperator, t.punctuation, t.list],
        color: gray,
      },
      { tag: [t.string, t.url, t.link], color: lightRed },
      { tag: t.regexp, color: darkOrange },
      { tag: t.number, color: darkCyan },
      {
        tag: [
          t.variableName,
          t.propertyName,
          t.special(t.definition(t.propertyName)),
          t.special(t.attributeName),
          t.constant(t.className),
        ],
        color: orange,
      },
      {
        tag: [
          t.standard(t.variableName),
          t.standard(t.function(t.variableName)),
          t.definition(t.propertyName),
          t.special(t.propertyName),
        ],
        color: yellow,
      },
      {
        tag: [
          t.function(t.variableName),
          t.function(t.propertyName),
          t.function(t.definition(t.propertyName)),
          t.className,
          t.namespace,
          t.macroName,
          t.labelName,
        ],
        color: lightGreen,
      },
      { tag: [t.typeName, t.definition(t.className)], color: cyan },
      { tag: t.heading, color: green, fontWeight: 'bold' },
      { tag: t.emphasis, fontStyle: 'italic' },
      { tag: t.strong, fontWeight: 'bold' },
      { tag: t.quote, color: lightCyan },
      { tag: t.contentSeparator, color: blue, fontWeight: 'bold' },
      { tag: t.inserted, color: lighterGreen },
      { tag: t.deleted, color: lighterRed },
      { tag: t.changed, color: lighterOrange },
      { tag: t.invalid, color: lighterRed, fontStyle: 'italic' },
    ],
  }
}
