import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const batchHighlighting: NodePropSource = styleTags({
  Keyword: tags.keyword,
  Comment: tags.lineComment,
  'Label LabelName': tags.labelName,
  CommandName: tags.function(tags.variableName),
  Flag: tags.attributeName,
  'Variable LoopVariable': tags.special(tags.variableName),
  VariableName: tags.definition(tags.variableName),
  'String Value CommandString': tags.string,
  '"\\""': tags.string,
  'Escape LineContinuation': tags.escape,
  Number: tags.number,
  CompareOp: tags.compareOperator,
  RedirectOp: tags.operator,
  '"&" "&&" "||" "|"': tags.controlOperator,
  '"="': tags.definitionOperator,
  '"@"': tags.modifier,
  '"(" ")"': tags.paren,
})
