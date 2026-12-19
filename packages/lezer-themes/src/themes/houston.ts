import { tags as t } from '@lezer/highlight'

import type { LezerTheme } from '../types.ts'

const fg = '#eef0f9'
const bg = '#17191e'
const lighterBlueAlpha = '#eef0f98f'
const blue = '#54b9ff'
const lightBlue = '#acafff'
const orange = '#ffd493'
const cyan = '#4bf3c8'
const darkCyan = '#00daef'
const gray = '#ffffff'

export const theme: LezerTheme = {
  name: 'houston',
  displayName: 'Houston',
  type: 'dark',
  fg,
  bg,
  rules: [
    { tag: t.comment, color: lighterBlueAlpha, fontStyle: 'italic' },
    {
      tag: [
        t.keyword,
        t.function(t.operator),
        t.special(t.brace),
        t.function(t.punctuation),
        t.url,
        t.standard(t.typeName),
        t.labelName,
        t.tagName,
        t.annotation,
        t.processingInstruction,
        t.emphasis,
      ],
      color: blue,
    },
    {
      tag: [
        t.operatorKeyword,
        t.regexp,
        t.escape,
        t.standard(t.function(t.variableName)),
        t.constant(t.className),
      ],
      color: fg,
    },
    {
      tag: [
        t.self,
        t.constant(t.variableName),
        t.constant(t.definition(t.variableName)),
        t.standard(t.variableName),
        t.special(t.variableName),
        t.attributeName,
        t.typeName,
        t.className,
        t.namespace,
      ],
      color: lightBlue,
    },
    { tag: [t.null, t.atom, t.literal, t.strong, t.monospace, t.inserted], color: orange },
    {
      tag: [
        t.unit,
        t.attributeValue,
        t.variableName,
        t.local(t.definition(t.variableName)),
        t.propertyName,
        t.special(t.attributeName),
        t.heading,
        t.deleted,
      ],
      color: cyan,
    },
    { tag: t.definition(t.variableName), color: cyan, fontStyle: 'italic' },
    {
      tag: [
        t.function(t.variableName),
        t.function(t.definition(t.variableName)),
        t.function(t.propertyName),
        t.macroName,
        t.link,
      ],
      color: darkCyan,
    },
    { tag: t.invalid, color: gray },
  ],
}
