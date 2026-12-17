import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const sparqlHighlighting: NodePropSource = styleTags({
  Comment: tags.lineComment,
  Keyword: tags.keyword,
  VariableName: tags.variableName,
  FunctionName: tags.function(tags.variableName),
  IRI: tags.url,
  PrefixedName: tags.propertyName,
  BlankNode: tags.labelName,
  LanguageTag: tags.annotation,
  String: tags.string,
  Number: tags.number,
  Boolean: tags.bool,
  CompareOp: tags.compareOperator,
  '"+" "-" "*" "/" "^" "|" "?" "!" "&&" "||" "^^" "="': tags.operator,
  '"." "," ";"': tags.separator,
  '( )': tags.paren,
  '[ ]': tags.squareBracket,
  '{ }': tags.brace,
})
