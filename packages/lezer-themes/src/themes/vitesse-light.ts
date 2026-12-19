import { tags as t } from '@lezer/highlight'

import type { LezerTheme } from '../types.ts'

const fg = '#393a34'
const bg = '#ffffff'
const lightGray = '#a0ada0'
const darkerGreen = '#1e754f'
const red = '#ab5959'
const darkestOrange = '#a65e2b'
const gray = '#999999'
const lightRed = '#b56959'
const darkerOrange = '#ab5e3f'
const darkCyan = '#2f798a'
const orange = '#b07d48'
const yellow = '#998418'
const green = '#59873a'
const cyan = '#2e8f82'
const darkestGreen = '#1c6b48'
const lightCyan = '#2e808f'
const blue = '#005cc5'
const darkGreen = '#22863a'
const darkRed = '#b31d28'
const darkOrange = '#e36209'

export const theme: LezerTheme = {
  name: 'vitesse-light',
  displayName: 'Vitesse Light',
  type: 'light',
  fg,
  bg,
  rules: [
    { tag: t.comment, color: lightGray },
    {
      tag: [t.keyword, t.special(t.brace), t.bool, t.tagName, t.processingInstruction],
      color: darkerGreen,
    },
    {
      tag: [
        t.definitionKeyword,
        t.modifier,
        t.operatorKeyword,
        t.null,
        t.unit,
        t.operator,
        t.annotation,
      ],
      color: red,
    },
    { tag: [t.self, t.literal, t.special(t.variableName)], color: darkestOrange },
    {
      tag: [t.derefOperator, t.updateOperator, t.definitionOperator, t.punctuation, t.list],
      color: gray,
    },
    { tag: [t.string, t.url, t.link], color: lightRed },
    { tag: t.regexp, color: darkerOrange },
    { tag: t.number, color: darkCyan },
    {
      tag: [
        t.variableName,
        t.propertyName,
        t.special(t.definition(t.propertyName)),
        t.special(t.attributeName),
        t.constant(t.className),
      ],
      color: orange,
    },
    {
      tag: [
        t.standard(t.variableName),
        t.standard(t.function(t.variableName)),
        t.definition(t.propertyName),
        t.special(t.propertyName),
      ],
      color: yellow,
    },
    {
      tag: [
        t.function(t.variableName),
        t.function(t.propertyName),
        t.function(t.definition(t.propertyName)),
        t.className,
        t.namespace,
        t.macroName,
        t.labelName,
      ],
      color: green,
    },
    { tag: [t.typeName, t.definition(t.className)], color: cyan },
    { tag: t.heading, color: darkestGreen, fontWeight: 'bold' },
    { tag: t.emphasis, fontStyle: 'italic' },
    { tag: t.strong, fontWeight: 'bold' },
    { tag: t.quote, color: lightCyan },
    { tag: t.monospace, color: darkestGreen },
    { tag: t.contentSeparator, color: blue, fontWeight: 'bold' },
    { tag: t.inserted, color: darkGreen },
    { tag: t.deleted, color: darkRed },
    { tag: t.changed, color: darkOrange },
    { tag: t.invalid, color: darkRed, fontStyle: 'italic' },
  ],
}
