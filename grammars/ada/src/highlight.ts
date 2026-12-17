import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const adaHighlighting: NodePropSource = styleTags({
  'abort abs abstract accept access aliased all and array at begin body case constant declare delay delta digits do else elsif end entry exception exit for function generic goto if in interface is limited loop mod new not null of or others out overriding package parallel pragma private procedure protected raise range record rem renames requeue return reverse select separate some subtype synchronized tagged task terminate then type until use when while with xor':
    tags.keyword,
  VariableName: tags.variableName,
  Definition: tags.definition(tags.variableName),
  TypeName: tags.typeName,
  'Property AttributeName AspectName': tags.propertyName,
  PragmaName: tags.meta,
  Comment: tags.lineComment,
  Number: tags.number,
  String: tags.string,
  Character: tags.character,
  'AddOp MultiplyOp Power': tags.arithmeticOperator,
  CompareOp: tags.compareOperator,
  Assign: tags.definitionOperator,
  'Tick RangeOp Arrow Box "&" "|" "@"': tags.operator,
  '"(" ")"': tags.paren,
  '"[" "]"': tags.squareBracket,
  '"," ";" ":" "." "<<" ">>"': tags.punctuation,
})
