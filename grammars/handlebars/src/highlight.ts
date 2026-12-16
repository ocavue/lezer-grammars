import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const handlebarsHighlighting: NodePropSource = styleTags({
  'else as': tags.controlKeyword,
  this: tags.self,
  'BlockName/VariableName BlockName/PropertyName': tags.controlKeyword,
  'PartialName/VariableName PartialName/PropertyName': tags.namespace,
  VariableName: tags.variableName,
  DataName: tags.special(tags.variableName),
  PropertyName: tags.propertyName,
  HashKey: tags.attributeName,
  'BlockParams/VariableName': tags.definition(tags.variableName),
  String: tags.string,
  Number: tags.number,
  Boolean: tags.bool,
  Null: tags.null,
  Comment: tags.blockComment,
  RawText: tags.content,
  '"{{" "}}" "{{{" "}}}" "{{{{" "}}}}"': tags.brace,
  '"#" "#>" "#*" "^" "/" ">" "&" "*"': tags.keyword,
  '"(" ")"': tags.paren,
  '"." ".."': tags.derefOperator,
  '"=" "|"': tags.punctuation,
})
