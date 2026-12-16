import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const codeqlHighlighting: NodePropSource = styleTags({
  LineComment: tags.lineComment,
  BlockComment: tags.blockComment,
  Keyword: tags.keyword,
  'Boolean/Keyword': tags.bool,
  'Self/Keyword': tags.self,
  'TypeName/Keyword TypeName': tags.typeName,
  VariableName: tags.variableName,
  Definition: tags.function(tags.definition(tags.variableName)),
  'Call/Reference/VariableName Call/MemberExpression/VariableName': tags.function(
    tags.variableName,
  ),
  Integer: tags.integer,
  Float: tags.float,
  String: tags.string,
  '+ - "*" "/" %': tags.arithmeticOperator,
  '= "!=" < > <= >=': tags.compareOperator,
  '| .. ?': tags.operator,
  _: tags.variableName,
  '. ::': tags.derefOperator,
  ', ;': tags.separator,
  '( )': tags.paren,
  '[ ]': tags.squareBracket,
  '{ }': tags.brace,
})
