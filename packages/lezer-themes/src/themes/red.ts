import { tags as t } from '@lezer/highlight'

import type { LezerTheme } from '../types.ts'

const fg = '#f8f8f8'
const bg = '#390000'
const lightestRedAlpha = '#e7c0c0ff'
const darkerRedAlpha = '#f12727ff'
const redAlpha = '#ff6262ff'
const darkerOrangeAlpha = '#fb9a4bff'
const darkRed4Alpha = '#994646ff'
const darkestRed = '#ec0d1e'
const darkRedAlpha = '#cd8d8dff'
const darkOrangeAlpha = '#ffb454ff'
const yellowAlpha = '#ffe862ff'
const lightRedAlpha = '#eb939aff'
const orangeAlpha = '#fec758ff'
const greenAlpha = '#9df39fff'
const darkRed3Alpha = '#ec0d1eff'
const darkGreenAlpha = '#41a83eff'
const lighterRedAlpha = '#ec9799ff'
const grayAlpha = '#f8f8f8ff'
const lightGrayAlpha = '#ffffffff'

export const theme: LezerTheme = {
  name: 'red',
  displayName: 'Red',
  type: 'dark',
  fg,
  bg,
  rules: [
    { tag: t.comment, color: lightestRedAlpha, fontStyle: 'italic' },
    { tag: [t.keyword, t.operator, t.processingInstruction, t.quote], color: darkerRedAlpha },
    {
      tag: [
        t.definitionKeyword,
        t.modifier,
        t.function(t.operator),
        t.function(t.punctuation),
        t.annotation,
      ],
      color: redAlpha,
      fontWeight: 'bold',
    },
    {
      tag: [
        t.self,
        t.variableName,
        t.propertyName,
        t.special(t.definition(t.propertyName)),
        t.emphasis,
      ],
      color: darkerOrangeAlpha,
      fontStyle: 'italic',
    },
    { tag: [t.null, t.atom, t.literal], color: darkRed4Alpha },
    { tag: t.special(t.brace), color: darkestRed },
    { tag: [t.string, t.url, t.link, t.monospace], color: darkRedAlpha },
    { tag: [t.regexp, t.standard(t.function(t.variableName))], color: darkOrangeAlpha },
    { tag: t.escape, color: yellowAlpha },
    { tag: [t.color, t.standard(t.variableName)], color: lightRedAlpha },
    {
      tag: [
        t.function(t.variableName),
        t.function(t.propertyName),
        t.attributeName,
        t.typeName,
        t.className,
        t.namespace,
        t.macroName,
        t.labelName,
        t.standard(t.tagName),
      ],
      color: orangeAlpha,
    },
    { tag: [t.special(t.propertyName), t.standard(t.typeName)], color: greenAlpha },
    { tag: t.meta, color: darkRed3Alpha },
    { tag: t.heading, color: orangeAlpha, fontWeight: 'bold' },
    { tag: t.strong, color: darkerOrangeAlpha, fontWeight: 'bold' },
    { tag: t.list, color: redAlpha },
    { tag: t.strikethrough, textDecoration: 'line-through' },
    { tag: t.inserted, color: darkGreenAlpha },
    { tag: t.deleted, color: lighterRedAlpha },
    { tag: t.changed, color: grayAlpha },
    { tag: t.invalid, color: lightGrayAlpha },
  ],
}
