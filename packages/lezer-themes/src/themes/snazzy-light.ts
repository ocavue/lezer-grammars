import { tags as t } from '@lezer/highlight'

import type { LezerTheme } from '../types.ts'

const fg = '#565869'
const bg = '#fafbfc'
const blue = '#adb1c2'
const pink = '#f767bb'
const cyan = '#13bbb7'
const green = '#2dae58'
const redAlpha = '#ff5c57cc'
const yellow = '#cf9c00'
const lightYellow = '#f5b900'
const lightRed = '#ff5c57'
const darkBlue = '#09a1ed'
const darkerBlue = '#11658f'
const darkPink = '#c25193'
const darkGray = '#777985'
const gray = '#888888'
const darkRed = '#ff5c56'

export const theme: LezerTheme = {
  name: 'snazzy-light',
  displayName: 'Snazzy Light',
  type: 'light',
  fg,
  bg,
  rules: [
    { tag: [t.comment, t.operatorKeyword, t.operator, t.punctuation, t.meta, t.list], color: blue },
    { tag: [t.keyword, t.function(t.operator), t.processingInstruction, t.monospace], color: pink },
    { tag: [t.self, t.regexp, t.className, t.labelName, t.tagName], color: cyan },
    {
      tag: [t.null, t.atom, t.literal, t.special(t.variableName), t.typeName, t.heading],
      color: green,
    },
    { tag: t.unit, color: redAlpha },
    { tag: t.string, color: yellow },
    { tag: t.escape, color: lightYellow },
    { tag: t.number, color: lightRed },
    { tag: [t.url, t.link], color: yellow, textDecoration: 'underline' },
    {
      tag: [
        t.function(t.variableName),
        t.function(t.propertyName),
        t.function(t.definition(t.propertyName)),
        t.macroName,
        t.contentSeparator,
      ],
      color: darkBlue,
    },
    { tag: [t.definition(t.propertyName), t.special(t.propertyName)], color: darkerBlue },
    { tag: t.special(t.definition(t.propertyName)), color: fg },
    { tag: t.annotation, color: darkPink },
    { tag: t.emphasis, color: cyan, fontStyle: 'italic' },
    { tag: t.strong, color: cyan, fontWeight: 'bold' },
    { tag: t.quote, color: darkGray },
    { tag: [t.inserted, t.deleted, t.changed], color: gray },
    { tag: t.invalid, color: darkRed },
  ],
}
