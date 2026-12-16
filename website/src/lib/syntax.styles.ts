import * as stylex from '@stylexjs/stylex'

import { colors, fontWeights, sizes, syntax } from '../styles/tokens.stylex.ts'

export const syntaxStyles = stylex.create({
  comment: { color: syntax.comment, fontStyle: 'italic' },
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
  link: { color: syntax.link, textDecorationLine: 'underline' },
  operator: { color: syntax.operator },
  punctuation: { color: syntax.punctuation },
  heading: { color: syntax.heading, fontWeight: fontWeights.bold },
  strong: { fontWeight: fontWeights.bold },
  emphasis: { fontStyle: 'italic' },
  strikethrough: { textDecorationLine: 'line-through' },
  invalid: { color: syntax.invalid },
  error: {
    textDecorationLine: 'underline',
    textDecorationStyle: 'wavy',
    textDecorationColor: colors.danger,
    textDecorationSkipInk: 'none',
  },
  errorMark: {
    display: 'inline-block',
    width: sizes.ring,
    marginInline: `calc(${sizes.ring} / -2)`,
    height: '1lh',
    verticalAlign: 'top',
    backgroundColor: colors.danger,
  },
})
