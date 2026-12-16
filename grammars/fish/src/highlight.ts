import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const fishHighlighting: NodePropSource = styleTags({
  'if else end for in while switch case begin return break continue': tags.controlKeyword,
  function: tags.definitionKeyword,
  'and or not': tags.operatorKeyword,
  'time command builtin exec': tags.modifier,
  Comment: tags.lineComment,
  'CommandName/Word': tags.function(tags.variableName),
  FunctionName: tags.function(tags.definition(tags.variableName)),
  Option: tags.attributeName,
  Variable: tags.variableName,
  'Assignment/VariableName ForStatement/VariableName': tags.definition(tags.variableName),
  'String RawString': tags.string,
  '"\\"" "\'"': tags.string,
  Escape: tags.escape,
  Number: tags.number,
  FileDescriptor: tags.number,
  '"&&" "||"': tags.logicOperator,
  '"!"': tags.logicOperator,
  '"|" "&|" "|&" ">" ">>" "<" ">?" ">>?" "<?" "&>" "&>>" "&>?" ">&" "<&" ".." "-" "+"':
    tags.operator,
  '"="': tags.definitionOperator,
  '";" "&"': tags.separator,
  '"{" "}"': tags.brace,
  '"(" ")" "$("': tags.paren,
  '"[" "]"': tags.squareBracket,
})
