import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const clojureHighlighting: NodePropSource = styleTags({
  Comment: tags.lineComment,
  'Discard!': tags.comment,
  Symbol: tags.variableName,
  Operator: tags.function(tags.variableName),
  DefName: tags.definition(tags.variableName),
  'SpecialKeyword DefKeyword': tags.keyword,
  Keyword: tags.atom,
  Number: tags.number,
  SymbolicValue: tags.number,
  Boolean: tags.bool,
  Nil: tags.null,
  'String "\\""': tags.string,
  Escape: tags.escape,
  'RegExp "#\\"" RegExp/"\\""': tags.regexp,
  Character: tags.character,
  'Tag NamespacedMapPrefix': tags.typeName,
  '"^" "#^"': tags.meta,
  '"\'" "`" "~" "~@" "@" "#\'" "#="': tags.operator,
  '"#_"': tags.comment,
  '"#?" "#?@"': tags.meta,
  '"(" ")" "#("': tags.paren,
  '"[" "]"': tags.squareBracket,
  '"{" "}" "#{"': tags.brace,
})
