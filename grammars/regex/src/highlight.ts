import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const regexHighlighting: NodePropSource = styleTags({
  'Escape PosixClass ClassStringDisjunction': tags.escape,
  'CharacterClassEscape UnicodeProperty AnyCharacter': tags.atom,
  'Backreference Recursion': tags.special(tags.variableName),
  GroupName: tags.labelName,
  Anchor: tags.keyword,
  Quantifier: tags.operator,
  InlineFlags: tags.modifier,
  Comment: tags.comment,
  Condition: tags.special(tags.variableName),
  '"|" "-" ClassSetOperator': tags.operator,
  '"(?=" "(?!" "(?<=" "(?<!" "(?>" "(?(" "(?|" "?=" "?!" "?<=" "?<!"': tags.keyword,
  '"(" ")" "(?:" "(?<" "(?P<" "(?\'" ">" "\'" ":"': tags.paren,
  '"[" "[^" "]"': tags.squareBracket,
})
