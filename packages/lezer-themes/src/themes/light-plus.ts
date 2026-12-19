import { tags as t } from '@lezer/highlight'

import type { LezerTheme } from '../types.ts'

const fg = '#000000'
const bg = '#ffffff'
const darkGreen = '#008000'
const keyword = '#0000ff'
const purple = '#af00db'
const green = '#098658'
const tag = '#800000'
const string = '#a31515'
const pink = '#811f3f'
const escape = '#ee0000'
const color = '#0451a5'
const variable = '#001080'
const constant = '#0070c1'
const orange = '#795e26'
const attribute = '#e50000'
const cyan = '#267f99'
const strong = '#000080'
const invalid = '#cd3131'

export const theme: LezerTheme = {
  name: 'light-plus',
  displayName: 'Light Plus',
  type: 'light',
  fg,
  bg,
  rules: [
    { tag: t.comment, color: darkGreen },
    {
      tag: [
        t.keyword,
        t.function(t.operator),
        t.special(t.brace),
        t.function(t.punctuation),
        t.attributeValue,
        t.bool,
        t.special(t.variableName),
        t.meta,
      ],
      color: keyword,
    },
    { tag: [t.controlKeyword, t.moduleKeyword], color: purple },
    { tag: t.operatorKeyword, color: fg },
    { tag: [t.unit, t.number, t.inserted], color: green },
    { tag: [t.angleBracket, t.tagName, t.monospace], color: tag },
    { tag: [t.string, t.link, t.deleted], color: string },
    { tag: t.regexp, color: pink },
    { tag: t.escape, color: escape },
    { tag: t.url, textDecoration: 'underline' },
    { tag: [t.color, t.changed], color: color },
    { tag: [t.variableName, t.propertyName], color: variable },
    { tag: t.constant(t.variableName), color: constant },
    { tag: [t.function(t.variableName), t.function(t.propertyName), t.macroName], color: orange },
    { tag: [t.attributeName, t.constant(t.className)], color: attribute },
    { tag: [t.typeName, t.className, t.namespace], color: cyan },
    { tag: t.heading, color: tag, fontWeight: 'bold' },
    { tag: t.emphasis, fontStyle: 'italic' },
    { tag: t.strong, color: strong, fontWeight: 'bold' },
    { tag: t.strikethrough, textDecoration: 'line-through' },
    { tag: t.invalid, color: invalid },
  ],
}
