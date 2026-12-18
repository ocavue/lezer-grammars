import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const vhdlHighlighting: NodePropSource = styleTags({
  'entity architecture package configuration context function procedure process block component record protected units':
    tags.definitionKeyword,
  'if then elsif else case when loop while for generate begin end': tags.controlKeyword,
  'is Keyword': tags.keyword,
  VariableName: tags.variableName,
  Definition: tags.definition(tags.variableName),
  'Subprogram/Definition': tags.function(tags.definition(tags.variableName)),
  'EntityDeclaration/Definition ComponentDeclaration/Definition TypeDeclaration/Definition SubtypeDeclaration/Definition':
    tags.definition(tags.typeName),
  PropertyName: tags.propertyName,
  AttributeName: tags.attributeName,
  LabelName: tags.labelName,
  LineComment: tags.lineComment,
  BlockComment: tags.blockComment,
  Number: tags.number,
  'String BitString': tags.string,
  Character: tags.character,
  'Operator Tick': tags.operator,
  '"=>"': tags.punctuation,
  '"," ";" ":" "."': tags.punctuation,
  '"(" ")"': tags.paren,
  '"[" "]"': tags.squareBracket,
})
