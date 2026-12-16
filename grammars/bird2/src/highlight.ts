import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const bird2Highlighting: NodePropSource = styleTags({
  Comment: tags.lineComment,
  BlockComment: tags.blockComment,
  'Define Protocol Template Filter Function From Log Debug Version Keyword': tags.keyword,
  Control: tags.controlKeyword,
  Type: tags.typeName,
  'Identifier QuotedName': tags.variableName,
  'ProtocolType/Identifier ProtocolType/Keyword': tags.typeName,
  Boolean: tags.bool,
  String: tags.string,
  Number: tags.number,
  'Address ByteString': tags.literal,
  'Operator "?" "=" "->"': tags.operator,
  '"," ";" ":"': tags.separator,
  '"."': tags.derefOperator,
  '( )': tags.paren,
  '[ ]': tags.squareBracket,
  '{ }': tags.brace,
})
