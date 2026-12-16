import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const sshConfigHighlighting: NodePropSource = styleTags({
  Comment: tags.lineComment,
  'Option/Keyword': tags.propertyName,
  'Host/Keyword Match/Keyword': tags.keyword,
  'Host/Argument/Text': tags.heading,
  Criterion: tags.operatorKeyword,
  'Text StringContent CommandText': tags.string,
  Number: tags.number,
  Boolean: tags.bool,
  Token: tags.special(tags.string),
  Variable: tags.special(tags.variableName),
  Escape: tags.escape,
  'String/"\\""': tags.string,
  '"="': tags.definitionOperator,
})
