import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const typespecHighlighting: NodePropSource = styleTags({
  LineComment: tags.lineComment,
  BlockComment: tags.blockComment,
  'import using namespace model is extends alias const scalar init interface op internal extern auto dec fn enum union void never unknown valueof typeof':
    tags.keyword,
  TypeName: tags.typeName,
  NamespaceName: tags.namespace,
  FunctionName: tags.function(tags.variableName),
  VariableName: tags.variableName,
  'MemberName! PropertyName!': tags.propertyName,
  'DecoratorName DirectiveName "@" "@@"': tags.annotation,
  InterpolationStart: tags.brace,
  String: tags.string,
  Escape: tags.escape,
  Boolean: tags.bool,
  Number: tags.number,
  '"." "::"': tags.derefOperator,
  '"=" "=>" "|" "&" "?" "..." "#"': tags.operator,
  '"," ";" ":"': tags.separator,
  '"<" ">"': tags.angleBracket,
  '( )': tags.paren,
  '[ ]': tags.squareBracket,
  '{ }': tags.brace,
})
