import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const gitCommitHighlighting: NodePropSource = styleTags({
  SubjectText: tags.heading,
  Type: tags.keyword,
  Scope: tags.namespace,
  Breaking: tags.operator,
  '"(" ")" ":"': tags.punctuation,
  'Comment Scissors StatusMark Path': tags.comment,
  NewFile: tags.inserted,
  DeletedFile: tags.deleted,
  ChangedFile: tags.atom,
  TrailerKey: tags.propertyName,
  Separator: tags.punctuation,
})
