import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const shellSessionHighlighting: NodePropSource = styleTags({
  Prompt: tags.meta,
})
