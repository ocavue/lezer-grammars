import { tags as t } from '@lezer/highlight'

import type { LezerTheme } from '../types.ts'

const fg = '#90a4ae'
const bg = '#fafafa'
const cyan = '#39adb5'
const purple = '#9c3eda'
const lightRed = '#f76d47'
const green = '#91b859'
const lighterRed = '#ff5370'
const red = '#e53935'
const blue = '#6182b8'
const orange = '#e2931d'

export const theme: LezerTheme = {
  name: 'material-theme-lighter',
  displayName: 'Material Theme Lighter',
  type: 'light',
  fg,
  bg,
  rules: [
    { tag: t.comment, fontStyle: 'italic' },
    { tag: [t.keyword, t.processingInstruction, t.quote], color: cyan, fontStyle: 'italic' },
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
        t.null,
        t.atom,
        t.operator,
        t.punctuation,
        t.meta,
        t.list,
        t.contentSeparator,
      ],
      color: cyan,
    },
    { tag: t.self, color: fg },
    { tag: [t.unit, t.number], color: lightRed },
    { tag: [t.string, t.regexp, t.link, t.monospace, t.inserted], color: green },
    { tag: t.bool, color: lighterRed },
    { tag: t.url, color: red, textDecoration: 'underline' },
    { tag: [t.function(t.variableName), t.function(t.propertyName), t.macroName], color: blue },
    { tag: [t.typeName, t.className, t.labelName, t.heading], color: orange },
    { tag: t.namespace, color: orange, fontStyle: 'italic' },
    { tag: [t.tagName, t.deleted], color: red },
    { tag: t.emphasis, color: red, fontStyle: 'italic' },
    { tag: t.strong, color: red, fontWeight: 'bold' },
  ],
}
