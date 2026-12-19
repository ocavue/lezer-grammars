import { tags as t } from '@lezer/highlight'

import type { LezerTheme } from '../types.ts'

const fg = '#ffffff'
const bg = '#27212e'
const gray = '#91889b'
const darkCyan = '#40b4c4'
const purple = '#a96bc0'
const cyan = '#74dfc4'
const yellow = '#ffe261'
const darkPurple = '#7b6995'
const lightCyan = '#b4dce7'
const lightPurple = '#b381c5'
const pink = '#eb64b9'

export const theme: LezerTheme = {
  name: 'laserwave',
  displayName: 'LaserWave',
  type: 'dark',
  fg,
  bg,
  rules: [
    { tag: t.comment, color: gray },
    { tag: [t.keyword, t.propertyName, t.processingInstruction, t.heading], color: darkCyan },
    {
      tag: [
        t.definitionKeyword,
        t.function(t.operator),
        t.function(t.punctuation),
        t.typeName,
        t.className,
        t.namespace,
      ],
      color: purple,
    },
    { tag: [t.modifier, t.atom, t.special(t.propertyName), t.definition(t.className)], color: fg },
    {
      tag: [
        t.operatorKeyword,
        t.operator,
        t.labelName,
        t.tagName,
        t.documentMeta,
        t.annotation,
        t.inserted,
      ],
      color: cyan,
    },
    { tag: [t.self, t.null, t.bool], color: yellow },
    { tag: [t.derefOperator, t.punctuation, t.list, t.contentSeparator], color: darkPurple },
    { tag: [t.string, t.regexp, t.link], color: lightCyan },
    { tag: t.number, color: lightPurple },
    {
      tag: [
        t.function(t.variableName),
        t.function(t.propertyName),
        t.attributeName,
        t.constant(t.className),
        t.macroName,
        t.emphasis,
        t.strong,
        t.deleted,
      ],
      color: pink,
    },
  ],
}
