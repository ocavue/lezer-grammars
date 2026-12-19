import { tags as t } from '@lezer/highlight'

import type { LezerTheme } from '../../types.ts'

interface KanagawaPalette {
  fg: string
  bg: string
  gray: string
  purple: string
  orange: string
  yellow: string
  lightestOrange: string
  blue: string
  green: string
  lightOrange: string
  lightBlue: string
  pink: string
  darkBlue: string
  cyan: string
  red: string
  lightGreen: string
  lighterRed: string
  lighterOrange: string
  lightRed: string
}

export function createKanagawaTheme(
  name: string,
  displayName: string,
  type: 'light' | 'dark',
  palette: KanagawaPalette,
): LezerTheme {
  const {
    fg,
    bg,
    gray,
    purple,
    orange,
    yellow,
    lightestOrange,
    blue,
    green,
    lightOrange,
    lightBlue,
    pink,
    darkBlue,
    cyan,
    red,
    lightGreen,
    lighterRed,
    lighterOrange,
    lightRed,
  } = palette
  return {
    name,
    displayName,
    type,
    fg,
    bg,
    rules: [
      { tag: t.comment, color: gray },
      {
        tag: [
          t.keyword,
          t.function(t.operator),
          t.function(t.punctuation),
          t.attributeName,
          t.constant(t.className),
          t.meta,
        ],
        color: purple,
      },
      { tag: [t.moduleKeyword, t.null, t.atom, t.bool, t.color], color: orange },
      {
        tag: [
          t.operatorKeyword,
          t.unit,
          t.operator,
          t.propertyName,
          t.namespace,
          t.tagName,
          t.documentMeta,
        ],
        color: yellow,
      },
      {
        tag: [t.self, t.standard(t.variableName), t.special(t.variableName)],
        color: lightestOrange,
      },
      { tag: [t.derefOperator, t.punctuation, t.list], color: blue },
      { tag: [t.string, t.monospace], color: green },
      { tag: t.regexp, color: lightOrange },
      { tag: t.escape, color: lightBlue },
      { tag: t.number, color: pink },
      { tag: [t.url, t.link], color: lightBlue, textDecoration: 'underline' },
      { tag: [t.function(t.variableName), t.function(t.propertyName), t.heading], color: darkBlue },
      { tag: [t.definition(t.propertyName), t.special(t.propertyName)], color: fg },
      { tag: [t.typeName, t.className, t.labelName], color: cyan },
      { tag: t.macroName, color: red },
      { tag: t.emphasis, color: red, fontStyle: 'italic' },
      { tag: t.strong, fontWeight: 'bold' },
      { tag: t.quote, fontStyle: 'italic' },
      { tag: t.contentSeparator, color: blue, fontWeight: 'bold' },
      { tag: t.inserted, color: lightGreen },
      { tag: t.deleted, color: lighterRed },
      { tag: t.changed, color: lighterOrange },
      { tag: t.invalid, color: lightRed },
    ],
  }
}
