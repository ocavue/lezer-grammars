import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const purescriptHighlighting: NodePropSource = styleTags({
  'module import where hiding as data type newtype class instance else derive foreign infix infixl infixr do ado let in case of if then role nominal representational phantom forall':
    tags.keyword,
  Comment: tags.lineComment,
  BlockComment: tags.blockComment,
  Definition: tags.definition(tags.variableName),
  VariableName: tags.variableName,
  'Property!': tags.propertyName,
  Constructor: tags.typeName,
  'ModuleName/Constructor': tags.namespace,
  'Wildcard Hole': tags.special(tags.variableName),
  Boolean: tags.bool,
  Number: tags.number,
  Character: tags.character,
  String: tags.string,
  'Operator Arrow BindArrow Constraint Annotation Bar Equals Backtick': tags.operator,
  Dot: tags.derefOperator,
  ',': tags.separator,
  '( )': tags.paren,
  '[ ]': tags.squareBracket,
  '{ }': tags.brace,
})
