import { tags as t } from '@lezer/highlight'

import type { LezerThemeRule } from '../types.ts'

interface GithubPrimerPalette {
  fg: string
  gray: string
  red: string
  literal: string
  string: string
  orange: string
  purple: string
  green: string
  deleted: string
}

export function createGithubPrimerRules({
  fg,
  gray,
  red,
  literal,
  string,
  orange,
  purple,
  green,
  deleted,
}: GithubPrimerPalette): LezerThemeRule[] {
  return [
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
        t.attributeName,
        t.standard(t.typeName),
        t.constant(t.className),
        t.monospace,
      ],
      color: literal,
    },
    { tag: [t.derefOperator, t.local(t.definition(t.variableName))], color: fg },
    { tag: [t.string, t.regexp, t.link], color: string },
    { tag: t.url, textDecoration: 'underline' },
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
    { tag: [t.heading, t.contentSeparator], color: literal, fontWeight: 'bold' },
    { tag: t.emphasis, fontStyle: 'italic' },
    { tag: t.strong, fontWeight: 'bold' },
    { tag: t.strikethrough, textDecoration: 'line-through' },
    { tag: t.deleted, color: deleted },
    { tag: t.invalid, color: deleted, fontStyle: 'italic' },
  ]
}
