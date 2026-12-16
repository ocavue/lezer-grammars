import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const iniHighlighting: NodePropSource = styleTags({
  Comment: tags.lineComment,
  SectionName: tags.heading,
  Key: tags.propertyName,
  Value: tags.string,
  '= :': tags.definitionOperator,
  '[ ]': tags.squareBracket,
})
