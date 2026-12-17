import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const dreamMakerHighlighting: NodePropSource = styleTags({
  '"\\""': tags.string,
  '"{\\"" "\\"}"': tags.string,
  Comment: tags.lineComment,
  BlockComment: tags.blockComment,
  Directive: tags.meta,
  'Escape LineContinuation': tags.escape,
  'String StringContent Resource RawString': tags.string,
  DeclarationKeyword: tags.definitionKeyword,
  ControlKeyword: tags.controlKeyword,
  'NewKeyword OperatorKeyword': tags.operatorKeyword,
  Self: tags.self,
  Null: tags.null,
  'PathSegment TypeName': tags.typeName,
  'Definition/PathSegment': tags.definition(tags.variableName),
  VariableName: tags.variableName,
  'CallExpression/VariableName': tags.function(tags.variableName),
  Number: tags.number,
  'Operator "/"': tags.operator,
  '. , ;': tags.punctuation,
  '( )': tags.paren,
  '[ ]': tags.squareBracket,
  '{ }': tags.brace,
})
