import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const clarityHighlighting: NodePropSource = styleTags({
  Comment: tags.lineComment,
  Identifier: tags.variableName,
  Callee: tags.function(tags.variableName),
  Builtin: tags.standard(tags.variableName),
  FunctionName: tags.function(tags.definition(tags.variableName)),
  VariableDefinition: tags.definition(tags.variableName),
  DefineKeyword: tags.definitionKeyword,
  ControlKeyword: tags.controlKeyword,
  Constructor: tags.keyword,
  Keyword: tags.special(tags.variableName),
  'TypeName TraitRef': tags.typeName,
  PropertyName: tags.propertyName,
  'Integer UInt': tags.integer,
  Buffer: tags.number,
  'String "\\"" "u\\""': tags.string,
  Escape: tags.escape,
  Principal: tags.special(tags.string),
  Boolean: tags.bool,
  None: tags.null,
  '"(" ")"': tags.paren,
  '"{" "}"': tags.brace,
  '":"': tags.punctuation,
  '","': tags.separator,
})
