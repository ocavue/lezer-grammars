import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const rosmsgHighlighting: NodePropSource = styleTags({
  Comment: tags.lineComment,
  Annotation: tags.meta,
  Separator: tags.separator,
  'TypeName StringName': tags.typeName,
  Property: tags.propertyName,
  ConstantName: tags.constant(tags.variableName),
  'Number Integer': tags.number,
  Boolean: tags.bool,
  'String BareString': tags.string,
  '"="': tags.definitionOperator,
  '"<="': tags.compareOperator,
  '"/"': tags.derefOperator,
  '"[" "]"': tags.squareBracket,
  '","': tags.separator,
})
