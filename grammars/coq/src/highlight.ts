import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const coqHighlighting: NodePropSource = styleTags({
  Comment: tags.blockComment,
  'DeclarationKeyword Keyword Modifier Match In EndMatch': tags.keyword,
  Tactic: tags.controlKeyword,
  Sort: tags.typeName,
  VariableName: tags.variableName,
  DefinitionName: tags.definition(tags.variableName),
  Field: tags.propertyName,
  GoalSelector: tags.labelName,
  Number: tags.number,
  String: tags.string,
  Operator: tags.operator,
  Bullet: tags.punctuation,
  '"." "," ";" ":"': tags.separator,
  '"(" ")" ".("': tags.paren,
  '"[" "]" ".["': tags.squareBracket,
  '"{" "}"': tags.brace,
})
