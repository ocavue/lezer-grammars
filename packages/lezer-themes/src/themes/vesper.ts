import { tags as t } from '@lezer/highlight'

import type { LezerTheme } from '../types.ts'

const fg = '#ffffff'
const bg = '#101010'
const darkGrayAlpha = '#8b8b8b94'
const gray = '#a0a0a0'
const orange = '#ffc799'
const cyan = '#99ffe4'
const darkerGray = '#65737e'
const red = '#ff8080'

export const theme: LezerTheme = {
  name: 'vesper',
  displayName: 'Vesper',
  type: 'dark',
  fg,
  bg,
  rules: [
    { tag: t.comment, color: darkGrayAlpha },
    {
      tag: [
        t.keyword,
        t.operator,
        t.angleBracket,
        t.special(t.brace),
        t.function(t.punctuation),
        t.regexp,
        t.escape,
        t.standard(t.variableName),
        t.special(t.variableName),
        t.attributeName,
        t.constant(t.className),
        t.annotation,
        t.processingInstruction,
        t.changed,
      ],
      color: gray,
    },
    {
      tag: [
        t.atom,
        t.unit,
        t.number,
        t.bool,
        t.color,
        t.function(t.variableName),
        t.special(t.propertyName),
        t.function(t.propertyName),
        t.typeName,
        t.className,
        t.namespace,
        t.macroName,
        t.labelName,
        t.documentMeta,
        t.heading,
      ],
      color: orange,
    },
    { tag: [t.string, t.inserted], color: cyan },
    { tag: [t.url, t.link], color: orange, textDecoration: 'underline' },
    { tag: t.special(t.definition(t.propertyName)), color: fg },
    { tag: t.emphasis, fontStyle: 'italic' },
    { tag: t.strong, fontWeight: 'bold' },
    { tag: t.contentSeparator, color: darkerGray, fontWeight: 'bold' },
    { tag: [t.deleted, t.invalid], color: red },
  ],
}
