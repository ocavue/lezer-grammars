import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const bicepHighlighting: NodePropSource = styleTags({
  Comment: tags.lineComment,
  BlockComment: tags.blockComment,
  Directive: tags.meta,
  'param var output resource existing module type func metadata targetScope assert test extension with import as from':
    tags.definitionKeyword,
  'for in if': tags.controlKeyword,
  VariableName: tags.variableName,
  Definition: tags.definition(tags.variableName),
  PropertyName: tags.propertyName,
  TypeName: tags.typeName,
  'Decorator/VariableName Decorator/PropertyName @': tags.annotation,
  'CallExpression/VariableName': tags.function(tags.variableName),
  Number: tags.integer,
  Boolean: tags.bool,
  Null: tags.null,
  'Quote StringContent MultiStart MultiContent MultiEnd MultilineString': tags.string,
  Escape: tags.escape,
  InterpolationStart: tags.special(tags.brace),
  'UnionOp "^" "=" "=>" "..." "+" "-" "*" "/" "%" "<" ">" "<=" ">=" "==" "!=" "=~" "!~" "&&" "||" "??" "!" "?"':
    tags.operator,
  '"." "::"': tags.derefOperator,
  '"," ":"': tags.separator,
  '( )': tags.paren,
  '[ ]': tags.squareBracket,
  '{ }': tags.brace,
})
