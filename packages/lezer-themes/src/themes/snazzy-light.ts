import { tags as t } from '@lezer/highlight'

import type { LezerTheme } from '../types.ts'

const fg = '#565869'
const gray = '#adb1c2'
const pink = '#f767bb'
const cyan = '#13bbb7'
const green = '#2dae58'
const unit = '#ff5c57cc'
const yellow = '#cf9c00'
const lightYellow = '#f5b900'
const number = '#ff5c57'
const darkBlue = '#09a1ed'
const attribute = '#ff8380'
const darkPink = '#c25193'
const grayGray = '#777985'
const deleted = '#ff5c56'
const lightGray = '#888888'

export const theme: LezerTheme = {
  name: 'snazzy-light',
  displayName: 'Snazzy Light',
  type: 'light',
  fg,
  bg: '#fafbfc',
  rules: [
    { tag: [t.comment, t.operatorKeyword, t.operator, t.punctuation, t.meta, t.list], color: gray },
    { tag: [t.keyword, t.function(t.operator), t.processingInstruction, t.monospace], color: pink },
    { tag: [t.self, t.regexp, t.className, t.labelName, t.tagName], color: cyan },
    {
      tag: [
        t.null,
        t.atom,
        t.literal,
        t.special(t.variableName),
        t.typeName,
        t.heading,
        t.inserted,
      ],
      color: green,
    },
    { tag: t.unit, color: unit },
    { tag: t.string, color: yellow },
    { tag: t.escape, color: lightYellow },
    { tag: t.number, color: number },
    { tag: [t.url, t.link], color: yellow, textDecoration: 'underline' },
    {
      tag: [
        t.function(t.variableName),
        t.function(t.propertyName),
        t.macroName,
        t.contentSeparator,
      ],
      color: darkBlue,
    },
    { tag: t.attributeName, color: attribute },
    { tag: t.definition(t.typeName), color: fg },
    { tag: t.annotation, color: darkPink },
    { tag: t.emphasis, color: cyan, fontStyle: 'italic' },
    { tag: t.strong, color: cyan, fontWeight: 'bold' },
    { tag: t.quote, color: grayGray },
    { tag: t.strikethrough, textDecoration: 'line-through' },
    { tag: [t.deleted, t.invalid], color: deleted },
    { tag: t.changed, color: lightGray },
  ],
}
