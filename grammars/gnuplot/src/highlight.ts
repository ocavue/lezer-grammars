import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const gnuplotHighlighting: NodePropSource = styleTags({
  Comment: tags.lineComment,
  'If Else For Do While': tags.controlKeyword,
  'CommandName Plot SetKeyword Option TitleKeyword LabelsKeyword At Location Offset System':
    tags.keyword,
  Definition: tags.definition(tags.variableName),
  VariableName: tags.variableName,
  FunctionName: tags.function(tags.variableName),
  'Column DataName': tags.special(tags.variableName),
  Macro: tags.macroName,
  'String DataBody Substitution ShellCommand': tags.string,
  Number: tags.number,
  'Operator "="': tags.operator,
  '"(" ")"': tags.paren,
  '"[" "]"': tags.squareBracket,
  '"{" "}"': tags.brace,
  '"," ":" ";"': tags.separator,
  Continuation: tags.escape,
})
