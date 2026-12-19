import { tags as t } from '@lezer/highlight'

import type { LezerTheme } from '../../types.ts'

interface MaterialThemePalette {
  fg: string
  bg: string
  gray: string
  blue: string
  purple: string
  lightRed: string
  green: string
  lighterRed: string
  darkBlue: string
  red: string
  orange: string
}

export function createMaterialThemeTheme(
  name: string,
  displayName: string,
  type: 'light' | 'dark',
  palette: MaterialThemePalette,
): LezerTheme {
  const { fg, bg, gray, blue, purple, lightRed, green, lighterRed, darkBlue, red, orange } = palette
  return {
    name,
    displayName,
    type,
    fg,
    bg,
    rules: [
      { tag: [t.comment, t.docString], color: gray, fontStyle: 'italic' },
      { tag: [t.keyword, t.processingInstruction, t.quote], color: blue, fontStyle: 'italic' },
      {
        tag: [
          t.definitionKeyword,
          t.modifier,
          t.function(t.operator),
          t.function(t.punctuation),
          t.attributeName,
          t.constant(t.className),
          t.annotation,
        ],
        color: purple,
      },
      {
        tag: [
          t.operatorKeyword,
          t.self,
          t.null,
          t.atom,
          t.operator,
          t.punctuation,
          t.meta,
          t.heading,
          t.list,
          t.contentSeparator,
        ],
        color: blue,
      },
      { tag: [t.unit, t.number], color: lightRed },
      { tag: [t.string, t.regexp, t.inserted], color: green },
      { tag: t.bool, color: lighterRed },
      { tag: [t.url, t.link], color: green, textDecoration: 'underline' },
      { tag: t.definition(t.variableName), fontStyle: 'italic' },
      {
        tag: [t.local(t.definition(t.variableName)), t.constant(t.definition(t.variableName))],
        color: fg,
      },
      {
        tag: [
          t.function(t.variableName),
          t.function(t.definition(t.variableName)),
          t.function(t.propertyName),
          t.function(t.definition(t.propertyName)),
          t.macroName,
        ],
        color: darkBlue,
      },
      { tag: [t.definition(t.propertyName), t.tagName, t.deleted], color: red },
      { tag: [t.special(t.propertyName), t.typeName, t.className, t.labelName], color: orange },
      { tag: t.namespace, color: orange, fontStyle: 'italic' },
      { tag: t.emphasis, color: red, fontStyle: 'italic' },
      { tag: t.strong, color: red, fontWeight: 'bold' },
    ],
  }
}
