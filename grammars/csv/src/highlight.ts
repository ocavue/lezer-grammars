import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const csvHighlighting: NodePropSource = styleTags({
  Field1: tags.keyword,
  Field2: tags.string,
  Field3: tags.number,
  Field4: tags.typeName,
  Field5: tags.propertyName,
  Field6: tags.labelName,
  Delimiter: tags.separator,
})
