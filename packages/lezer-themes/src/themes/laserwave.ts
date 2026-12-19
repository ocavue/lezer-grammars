import { tags as t } from '@lezer/highlight'

import type { LezerTheme } from '../types.ts'

const fg = '#ffffff'
const gray = '#91889b'
const keyword = '#40b4c4'
const typePurple = '#a96bc0'
const tag = '#74dfc4'
const yellow = '#ffe261'
const punctuation = '#7b6995'
const string = '#b4dce7'
const number = '#b381c5'
const pink = '#eb64b9'

export const theme: LezerTheme = {
  name: 'laserwave',
  displayName: 'LaserWave',
  type: 'dark',
  fg,
  bg: '#27212e',
  rules: [
    { tag: t.comment, color: gray },
    { tag: [t.keyword, t.propertyName, t.processingInstruction, t.heading], color: keyword },
    {
      tag: [
        t.definitionKeyword,
        t.function(t.operator),
        t.function(t.punctuation),
        t.typeName,
        t.className,
        t.namespace,
      ],
      color: typePurple,
    },
    { tag: [t.modifier, t.atom, t.special(t.propertyName)], color: fg },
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
      color: tag,
    },
    { tag: [t.self, t.null, t.bool], color: yellow },
    { tag: [t.derefOperator, t.punctuation, t.list, t.contentSeparator], color: punctuation },
    { tag: [t.string, t.regexp, t.link], color: string },
    { tag: t.number, color: number },
    {
      tag: [
        t.function(t.variableName),
        t.function(t.propertyName),
        t.attributeName,
        t.constant(t.className),
        t.macroName,
        t.deleted,
      ],
      color: pink,
    },
    { tag: t.emphasis, color: pink, fontStyle: 'italic' },
    { tag: t.strong, color: pink, fontWeight: 'bold' },
    { tag: t.strikethrough, textDecoration: 'line-through' },
  ],
}
