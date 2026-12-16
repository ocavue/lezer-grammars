import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const logoHighlighting: NodePropSource = styleTags({
  Comment: tags.lineComment,
  'To End': tags.definitionKeyword,
  Control: tags.controlKeyword,
  ProcedureName: tags.definition(tags.function(tags.variableName)),
  DataWord: tags.string,
  Command: tags.function(tags.variableName),
  VariableName: tags.variableName,
  String: tags.string,
  'Number Origin': tags.number,
  Operator: tags.operator,
  Continuation: tags.escape,
  '[ ]': tags.squareBracket,
  '{ }': tags.brace,
  '( )': tags.paren,
})
