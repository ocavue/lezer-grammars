import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const haskellHighlighting: NodePropSource = styleTags({
  'module import where let in case of do if then else type data newtype deriving class instance default foreign infix infixl infixr qualified as hiding':
    tags.keyword,
  Comment: tags.lineComment,
  BlockComment: tags.blockComment,
  'Pragma Directive': tags.meta,
  VariableName: tags.variableName,
  'Type/VariableName': tags.typeName,
  Constructor: tags.typeName,
  'ModuleHeader/Constructor ImportDeclaration/Constructor': tags.namespace,
  'Field/VariableName FieldType/VariableName': tags.propertyName,
  Wildcard: tags.special(tags.variableName),
  Number: tags.number,
  String: tags.string,
  Character: tags.character,
  'Arrow Constraint BindArrow TypeAnnotation Bar Range LambdaStart Operator ConstructorOperator "`"':
    tags.operator,
  Equals: tags.definitionOperator,
  '( )': tags.paren,
  '[ ]': tags.squareBracket,
  '{ }': tags.brace,
  ', ;': tags.separator,
})
