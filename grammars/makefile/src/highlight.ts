import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const makefileHighlighting: NodePropSource = styleTags({
  Keyword: tags.keyword,
  Comment: tags.lineComment,
  LineContinuation: tags.escape,
  Escape: tags.escape,
  RecipePrefix: tags.modifier,
  Target: tags.labelName,
  TargetPattern: tags.labelName,
  VariableName: tags.variableName,
  'VariableAssignment/VariableName DefineDirective/VariableName': tags.definition(
    tags.variableName,
  ),
  FunctionName: tags.function(tags.variableName),
  String: tags.string,
  AssignOp: tags.definitionOperator,
  ': :: &: &:: | ;': tags.punctuation,
  ',': tags.separator,
  '$ $( ${ ) }': tags.special(tags.brace),
  '(': tags.paren,
})
