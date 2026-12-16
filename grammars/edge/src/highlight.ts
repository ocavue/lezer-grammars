import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const highlighting: NodePropSource = styleTags({
  'Open Close RawOpen RawClose Trim': tags.meta,
  TagName: tags.keyword,
  EscapedInterpolation: tags.escape,
  Comment: tags.comment,
  'ParenOpen ParenClose': tags.paren,
})
