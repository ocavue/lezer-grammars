import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const fennelHighlighting: NodePropSource = styleTags({
  Comment: tags.lineComment,
  Symbol: tags.variableName,
  Operator: tags.function(tags.variableName),
  DefName: tags.definition(tags.variableName),
  'FnKeyword DefKeyword SpecialKeyword': tags.keyword,
  'VarArgs HashArg': tags.special(tags.variableName),
  Keyword: tags.atom,
  Number: tags.number,
  Boolean: tags.bool,
  Nil: tags.null,
  'String String/"\\""': tags.string,
  'DocString DocString/"\\""': tags.docString,
  Escape: tags.escape,
  '"\'" "`" ","': tags.operator,
  '"#"': tags.operator,
  '"(" ")"': tags.paren,
  '"[" "]"': tags.squareBracket,
  '"{" "}"': tags.brace,
})
