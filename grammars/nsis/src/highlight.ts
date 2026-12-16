import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const nsisHighlighting: NodePropSource = styleTags({
  'SectionStart SectionEnd GroupStart GroupEnd FunctionStart FunctionEnd CommandName': tags.keyword,
  'DirectiveName MacroStart MacroEnd MacroName': tags.macroName,
  Label: tags.labelName,
  Word: tags.string,
  Number: tags.number,
  Option: tags.attributeName,
  Operator: tags.operator,
  VariableName: tags.variableName,
  'Define LangString': tags.constant(tags.variableName),
  'String/...': tags.string,
  'Escape LineContinuation': tags.escape,
  Comment: tags.lineComment,
  BlockComment: tags.blockComment,
})
