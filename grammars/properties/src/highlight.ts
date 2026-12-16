import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const propertiesHighlighting: NodePropSource = styleTags({
  Comment: tags.lineComment,
  Key: tags.propertyName,
  Value: tags.string,
  'Escape LineContinuation': tags.escape,
  '= :': tags.definitionOperator,
})
