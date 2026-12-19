import { tags as t } from '@lezer/highlight'

import type { LezerTheme } from '../types.ts'

const fg = '#eef0f9'
const comment = '#eef0f98f'
const keyword = '#54b9ff'
const typeBlue = '#acafff'
const orange = '#ffd493'
const cyan = '#4bf3c8'
const darkCyan = '#00daef'
const white = '#ffffff'

export const theme: LezerTheme = {
  name: 'houston',
  displayName: 'Houston',
  type: 'dark',
  fg,
  bg: '#17191e',
  rules: [
    { tag: t.comment, color: comment, fontStyle: 'italic' },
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
      ],
      color: keyword,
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
      color: typeBlue,
    },
    { tag: [t.null, t.atom, t.literal, t.monospace, t.inserted], color: orange },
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
    { tag: t.emphasis, color: keyword, fontStyle: 'italic' },
    { tag: t.strong, color: orange, fontWeight: 'bold' },
    { tag: t.strikethrough, textDecoration: 'line-through' },
    { tag: t.invalid, color: white },
  ],
}
