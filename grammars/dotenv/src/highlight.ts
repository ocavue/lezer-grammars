import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const dotenvHighlighting: NodePropSource = styleTags({
  Comment: tags.lineComment,
  Export: tags.keyword,
  Key: tags.variableName,
  'String UnquotedValue': tags.string,
  Escape: tags.escape,
  '= :': tags.definitionOperator,
})
