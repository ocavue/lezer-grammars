import { tags as t } from '@lezer/highlight'

import type { LezerTheme } from '../../types.ts'

interface GithubPrimerPalette {
  fg: string
  bg: string
  gray: string
  red: string
  blue: string
  lightBlue: string
  orange: string
  purple: string
  green: string
  lightRed: string
}

export function createGithubPrimerTheme(
  name: string,
  displayName: string,
  type: 'light' | 'dark',
  palette: GithubPrimerPalette,
): LezerTheme {
  const { fg, bg, gray, red, blue, lightBlue, orange, purple, green, lightRed } = palette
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
          t.operator,
          t.special(t.brace),
          t.function(t.punctuation),
          t.escape,
          t.annotation,
          t.processingInstruction,
        ],
        color: red,
      },
      {
        tag: [
          t.self,
          t.null,
          t.atom,
          t.literal,
          t.constant(t.variableName),
          t.constant(t.definition(t.variableName)),
          t.standard(t.variableName),
          t.special(t.variableName),
          t.standard(t.function(t.variableName)),
          t.special(t.propertyName),
          t.attributeName,
          t.standard(t.typeName),
          t.constant(t.className),
          t.monospace,
        ],
        color: blue,
      },
      { tag: [t.string, t.regexp], color: lightBlue },
      { tag: [t.url, t.link], color: lightBlue, textDecoration: 'underline' },
      {
        tag: [
          t.definition(t.variableName),
          t.special(t.definition(t.propertyName)),
          t.typeName,
          t.className,
          t.namespace,
          t.labelName,
          t.changed,
        ],
        color: orange,
      },
      { tag: t.local(t.definition(t.variableName)), color: fg },
      {
        tag: [
          t.function(t.variableName),
          t.function(t.definition(t.variableName)),
          t.function(t.propertyName),
          t.macroName,
        ],
        color: purple,
      },
      { tag: [t.tagName, t.quote, t.inserted], color: green },
      { tag: [t.heading, t.contentSeparator], color: blue, fontWeight: 'bold' },
      { tag: t.emphasis, fontStyle: 'italic' },
      { tag: t.strong, fontWeight: 'bold' },
      { tag: t.strikethrough, textDecoration: 'line-through' },
      { tag: t.deleted, color: lightRed },
      { tag: t.invalid, color: lightRed, fontStyle: 'italic' },
    ],
  }
}
