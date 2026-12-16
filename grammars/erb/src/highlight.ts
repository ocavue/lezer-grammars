import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const erbHighlighting: NodePropSource = styleTags({
  'TagOpen TagClose': tags.meta,
  LiteralTag: tags.escape,
  Comment: tags.comment,
})
