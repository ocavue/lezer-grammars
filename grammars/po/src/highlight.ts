import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const poHighlighting: NodePropSource = styleTags({
  Comment: tags.lineComment,
  'msgctxt msgid msgid_plural msgstr': tags.keyword,
  Number: tags.integer,
  '[ ]': tags.squareBracket,
  String: tags.string,
  Escape: tags.escape,
})
