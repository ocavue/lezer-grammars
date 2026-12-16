import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const diffHighlighting: NodePropSource = styleTags({
  'Command Meta OldFile NewFile': tags.heading,
  HunkHeader: tags.meta,
  Inserted: tags.inserted,
  Deleted: tags.deleted,
  NoNewline: tags.comment,
})
