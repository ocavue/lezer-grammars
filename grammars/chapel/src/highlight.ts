import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const chapelHighlighting: NodePropSource = styleTags({
  ForeignCode: tags.content,
  LineComment: tags.lineComment,
  'BlockComment/...': tags.blockComment,
  String: tags.string,
  Number: tags.number,
  Boolean: tags.bool,
  Nil: tags.null,
  Identifier: tags.variableName,
  Definition: tags.definition(tags.variableName),
  'ProcedureDeclaration/Definition IteratorDeclaration/Definition': tags.function(
    tags.definition(tags.variableName),
  ),
  'CallExpression/Identifier': tags.function(tags.variableName),
  TypeDefinition: tags.definition(tags.typeName),
  TypeName: tags.typeName,
  Property: tags.propertyName,
  'Attribute/Identifier': tags.annotation,
  'public private inline override extern export config prototype owned borrowed shared unmanaged atomic sparse ref inout out':
    tags.modifier,
  'module use import only except as class record enum var const type param proc iter operator where throws':
    tags.definitionKeyword,
  'for forall coforall foreach while do begin cobegin sync defer on if then else select when otherwise return yield break continue throw delete try catch require':
    tags.controlKeyword,
  'new in reduce scan by align dmapped with': tags.operatorKeyword,
  'AssignOp/...': tags.definitionOperator,
  'RangeOp/...': tags.operator,
  '"+" "-" "*" "/" "%" "**"': tags.arithmeticOperator,
  '"&" "|" "^" "~" "<<" ">>"': tags.bitwiseOperator,
  '"<" ">" "<=" ">=" "==" "!="': tags.compareOperator,
  '"!" "&&" "||"': tags.logicOperator,
  '"?" "#" "@" "..." "=>"': tags.operator,
  '"="': tags.definitionOperator,
  '"(" ")"': tags.paren,
  '"[" "]"': tags.squareBracket,
  '"{" "}"': tags.brace,
  '"," ";" ":" "."': tags.separator,
})
