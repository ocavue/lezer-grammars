import * as stylex from '@stylexjs/stylex'

import { colors, syntax } from '../styles/tokens.stylex.ts'

const decoration = {
  link: { textDecorationLine: 'underline' },
  strikethrough: { textDecorationLine: 'line-through' },
  error: {
    textDecorationLine: 'underline',
    textDecorationStyle: 'wavy',
    textDecorationColor: colors.danger,
    textDecorationSkipInk: 'none',
  },
} as const

export const syntaxStyles = stylex.create({
  comment: { color: syntax.comment },
  keyword: { color: syntax.keyword },
  string: { color: syntax.string },
  number: { color: syntax.number },
  atom: { color: syntax.atom },
  property: { color: syntax.property },
  func: { color: syntax.func },
  type: { color: syntax.type },
  tag: { color: syntax.tag },
  meta: { color: syntax.meta },
  escape: { color: syntax.escape },
  link: { color: syntax.link, ...decoration.link },
  operator: { color: syntax.operator },
  punctuation: { color: syntax.punctuation },
  heading: { color: syntax.heading },
  strikethrough: decoration.strikethrough,
  invalid: { color: syntax.invalid },
  error: decoration.error,
})

export type TokenName = keyof typeof syntaxStyles

export const highlightStyles = stylex.create({
  editor: {
    '::highlight(syntax-comment)': { color: syntax.comment },
    '::highlight(syntax-keyword)': { color: syntax.keyword },
    '::highlight(syntax-string)': { color: syntax.string },
    '::highlight(syntax-number)': { color: syntax.number },
    '::highlight(syntax-atom)': { color: syntax.atom },
    '::highlight(syntax-property)': { color: syntax.property },
    '::highlight(syntax-func)': { color: syntax.func },
    '::highlight(syntax-type)': { color: syntax.type },
    '::highlight(syntax-tag)': { color: syntax.tag },
    '::highlight(syntax-meta)': { color: syntax.meta },
    '::highlight(syntax-escape)': { color: syntax.escape },
    '::highlight(syntax-link)': { color: syntax.link, ...decoration.link },
    '::highlight(syntax-operator)': { color: syntax.operator },
    '::highlight(syntax-punctuation)': { color: syntax.punctuation },
    '::highlight(syntax-heading)': { color: syntax.heading },
    '::highlight(syntax-strikethrough)': decoration.strikethrough,
    '::highlight(syntax-invalid)': { color: syntax.invalid },
    '::highlight(syntax-error)': decoration.error,
    '::highlight(tree-hover)': { backgroundColor: colors.accentSoft },
  },
})
