import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const wolframHighlighting: NodePropSource = styleTags({
  Symbol: tags.variableName,
  'Call/Symbol': tags.function(tags.variableName),
  Pattern: tags.definition(tags.variableName),
  'Slot SlotSequence Out': tags.special(tags.variableName),
  Constant: tags.constant(tags.variableName),
  Boolean: tags.bool,
  Number: tags.number,
  Comment: tags.blockComment,
  String: tags.string,
  Continuation: tags.escape,
  'Operator FunctionOp ReplaceOp Derivative RuleOp Span': tags.operator,
  AssignOp: tags.definitionOperator,
  '( )': tags.paren,
  '[ ] 〚 〛': tags.squareBracket,
  '{ } <| |>': tags.brace,
  ', ;': tags.separator,
})
