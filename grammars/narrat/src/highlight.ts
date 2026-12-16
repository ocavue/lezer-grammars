import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'
export const narratHighlighting: NodePropSource = styleTags({
  LabelName: tags.labelName,
  Parameter: tags.definition(tags.variableName),
  CommandName: tags.function(tags.variableName),
  Keyword: tags.keyword,
  Comment: tags.lineComment,
  LineContinuation: tags.escape,
  String: tags.string,
  Name: tags.variableName,
  VariableName: tags.variableName,
  Number: tags.number,
  Boolean: tags.bool,
  Undefined: tags.null,
  Operator: tags.operator,
  ':': tags.punctuation,
  '( )': tags.paren,
})
