import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const relHighlighting: NodePropSource = styleTags({
  Comment: tags.lineComment,
  BlockComment: tags.blockComment,
  Annotation: tags.annotation,
  'def module entity value type bound ic': tags.definitionKeyword,
  'with use as': tags.moduleKeyword,
  'if then else end': tags.controlKeyword,
  'exists forall requires from for where in and or xor not implies iff': tags.operatorKeyword,
  VariableName: tags.variableName,
  VariableDefinition: tags.definition(tags.variableName),
  'Number Date': tags.number,
  Boolean: tags.bool,
  String: tags.string,
  Character: tags.character,
  Symbol: tags.atom,
  'Power MulOp AddOp SumOp': tags.arithmeticOperator,
  'CompareOp "="': tags.compareOperator,
  'UnionOp RestrictionOp OverrideOp XorOp EquivalenceOp "∧" "¬" "∀" "∃" "|" "#" "∨" "⇒" "⇐"':
    tags.operator,
  '"." "::"': tags.derefOperator,
  '"," ";" ":"': tags.separator,
  '( )': tags.paren,
  '[ ]': tags.squareBracket,
  '{ }': tags.brace,
})
