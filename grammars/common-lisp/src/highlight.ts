import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const commonLispHighlighting: NodePropSource = styleTags({
  Comment: tags.lineComment,
  'BlockComment UnclosedComment': tags.blockComment,
  'Symbol UninternedSymbol': tags.variableName,
  Operator: tags.function(tags.variableName),
  DefName: tags.definition(tags.variableName),
  'SpecialKeyword DefKeyword LambdaKeyword': tags.keyword,
  Keyword: tags.atom,
  'Number RadixNumber BitVector': tags.number,
  Boolean: tags.bool,
  Nil: tags.null,
  Character: tags.character,
  'String "\\""': tags.string,
  Escape: tags.escape,
  'LabelStart LabelReference': tags.labelName,
  Dot: tags.punctuation,
  'InvalidBits InvalidDots': tags.invalid,
  '"\'" "`" "," ",@" ",." "#\'" "#+" "#-" "#."': tags.operator,
  'ArrayPrefix StructurePrefix ComplexPrefix PathPrefix': tags.meta,
  '"(" ")" VectorStart': tags.paren,
})
