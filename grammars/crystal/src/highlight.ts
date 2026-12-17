import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const crystalHighlighting: NodePropSource = styleTags({
  'Keyword End': tags.keyword,
  Comment: tags.lineComment,
  VariableName: tags.variableName,
  TypeName: tags.typeName,
  MethodName: tags.function(tags.variableName),
  PropertyName: tags.propertyName,
  'MacroVariable InstanceVariable ClassVariable GlobalVariable': tags.special(tags.variableName),
  Self: tags.self,
  Number: tags.number,
  Bool: tags.bool,
  Nil: tags.null,
  Symbol: tags.atom,
  Char: tags.character,
  Regex: tags.regexp,
  'StringContent Command PercentString Heredoc': tags.string,
  'Quote StringStart': tags.string,
  Escape: tags.escape,
  'InterpolationStart MacroOpen MacroStart MacroEnd': tags.special(tags.brace),
  'Operator "=>" "->"': tags.operator,
  '":" "::" "." "," ";"': tags.punctuation,
  '( )': tags.paren,
  'IndexStart "@[" "[" "]"': tags.squareBracket,
  '{ }': tags.brace,
})
