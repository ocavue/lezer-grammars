import { tags as t } from '@lezer/highlight'

import type { LezerTheme } from '../types.ts'

const fg = '#c5c9c5'
const bg = '#181616'
const darkGray = '#737c73'
const blue = '#8992a7'
const darkestOrange = '#b6927b'
const orange = '#c4b28a'
const red = '#c4746e'
const gray = '#9e9b93'
const green = '#8a9a7b'
const darkerOrange = '#b98d7b'
const lighterBlue = '#949fb5'
const lighterGray = '#a292a3'
const lightBlue = '#8ba4b0'
const lightGray = '#8ea4a2'
const darkGreen = '#76946a'
const darkerRed = '#c34043'
const darkOrange = '#dca561'
const darkRed = '#e82424'

export const theme: LezerTheme = {
  name: 'kanagawa-dragon',
  displayName: 'Kanagawa Dragon',
  type: 'dark',
  fg,
  bg,
  rules: [
    { tag: t.comment, color: darkGray },
    {
      tag: [
        t.keyword,
        t.function(t.operator),
        t.function(t.punctuation),
        t.attributeName,
        t.constant(t.className),
        t.meta,
      ],
      color: blue,
    },
    { tag: [t.moduleKeyword, t.null, t.atom, t.bool, t.color], color: darkestOrange },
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
      color: orange,
    },
    {
      tag: [t.self, t.standard(t.variableName), t.special(t.variableName), t.macroName],
      color: red,
    },
    { tag: [t.derefOperator, t.punctuation, t.list], color: gray },
    { tag: [t.string, t.monospace], color: green },
    { tag: t.regexp, color: darkerOrange },
    { tag: t.escape, color: lighterBlue },
    { tag: t.number, color: lighterGray },
    { tag: [t.url, t.link], color: lighterBlue, textDecoration: 'underline' },
    { tag: [t.function(t.variableName), t.function(t.propertyName), t.heading], color: lightBlue },
    { tag: [t.definition(t.propertyName), t.special(t.propertyName)], color: fg },
    { tag: [t.typeName, t.className, t.labelName], color: lightGray },
    { tag: t.emphasis, color: red, fontStyle: 'italic' },
    { tag: t.strong, fontWeight: 'bold' },
    { tag: t.quote, fontStyle: 'italic' },
    { tag: t.contentSeparator, color: gray, fontWeight: 'bold' },
    { tag: t.inserted, color: darkGreen },
    { tag: t.deleted, color: darkerRed },
    { tag: t.changed, color: darkOrange },
    { tag: t.invalid, color: darkRed },
  ],
}
