import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const smalltalkHighlighting: NodePropSource = styleTags({
  Comment: tags.blockComment,
  VariableName: tags.variableName,
  VariableDefinition: tags.definition(tags.variableName),
  'UnaryMessage Keyword': tags.function(tags.propertyName),
  'Operator ":=" "<" ">"': tags.operator,
  '"^"': tags.controlKeyword,
  'Self Super ThisContext': tags.self,
  Boolean: tags.bool,
  Nil: tags.null,
  String: tags.string,
  Character: tags.character,
  'Symbol BareSymbol': tags.atom,
  Number: tags.number,
  '"(" ")" "#("': tags.paren,
  '"[" "]" "#["': tags.squareBracket,
  '"{" "}"': tags.brace,
  '"." ";" "|" ":"': tags.separator,
})
