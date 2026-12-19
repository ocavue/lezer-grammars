import { tags as t } from '@lezer/highlight'

import type { LezerThemeRule } from '../types.ts'

interface GithubLegacyPalette {
  fg: string
  gray: string
  red: string
  literal: string
  string: string
  regexp: string
  orange: string
  purple: string
  green: string
  lightRed: string
}

export function createGithubLegacyRules(palette: GithubLegacyPalette): LezerThemeRule[] {
  const { fg, gray, red, literal, string, regexp, orange, purple, green, lightRed } = palette
  return [
    { tag: t.comment, color: gray },
    {
      tag: [
        t.keyword,
        t.operator,
        t.function(t.punctuation),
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
        t.standard(t.typeName),
        t.monospace,
      ],
      color: literal,
    },
    { tag: [t.derefOperator, t.local(t.definition(t.variableName))], color: fg },
    { tag: [t.special(t.brace), t.string], color: string },
    { tag: t.regexp, color: regexp },
    { tag: t.url, textDecoration: 'underline' },
    {
      tag: [t.definition(t.variableName), t.special(t.definition(t.propertyName)), t.changed],
      color: orange,
    },
    {
      tag: [
        t.function(t.variableName),
        t.function(t.definition(t.variableName)),
        t.function(t.propertyName),
        t.attributeName,
        t.typeName,
        t.className,
        t.namespace,
        t.macroName,
        t.labelName,
      ],
      color: purple,
    },
    { tag: [t.tagName, t.quote, t.inserted], color: green },
    { tag: [t.heading, t.contentSeparator], color: literal, fontWeight: 'bold' },
    { tag: t.emphasis, fontStyle: 'italic' },
    { tag: t.strong, fontWeight: 'bold' },
    { tag: t.link, color: regexp, textDecoration: 'underline' },
    { tag: t.strikethrough, textDecoration: 'line-through' },
    { tag: t.deleted, color: lightRed },
    { tag: t.invalid, color: lightRed, fontStyle: 'italic' },
  ]
}
