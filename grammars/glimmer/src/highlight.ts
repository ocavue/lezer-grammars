import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const highlighting: NodePropSource = styleTags({
  'StartTag EndTag StartCloseTag': tags.angleBracket,
  TagName: tags.tagName,
})
