import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'
export const cueHighlighting: NodePropSource = styleTags({
  Keyword: tags.keyword,
  Comment: tags.lineComment,
  Attribute: tags.meta,
  'Identifier AliasName': tags.variableName,
  'Label/Identifier Label/Alias/Identifier Label/PostfixExpression/Identifier Label/PostfixExpression/Alias/Identifier PropertyName':
    tags.propertyName,
  Number: tags.number,
  Boolean: tags.bool,
  'Null Bottom': tags.null,
  'RawString Bytes Text CloseQuote "\\""': tags.string,
  Escape: tags.escape,
  InterpolationStart: tags.special(tags.brace),
  '"(" ")"': tags.paren,
  '"[" "]"': tags.squareBracket,
  '"{" "}"': tags.brace,
  '":" "," "."': tags.separator,
  '"#" "!" "?" "~" "..." "=" "->" "+" "-" "*" "/" "==" "!=" "=~" "!~" "<" ">" "<=" ">=" "||" "&&" "|" "&"':
    tags.operator,
})
