import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const beancountHighlighting: NodePropSource = styleTags({
  Comment: tags.lineComment,
  Heading: tags.heading,
  'open close commodity pad balance price note document event query custom txn': tags.keyword,
  'option include plugin pushtag poptag pushmeta popmeta': tags.keyword,
  Account: tags.variableName,
  Currency: tags.typeName,
  Key: tags.propertyName,
  Tag: tags.labelName,
  Link: tags.link,
  'Boolean Null': tags.atom,
  'Number Date': tags.number,
  String: tags.string,
  Flag: tags.keyword,
  'Sign Product "@" "@@" "~" "*" "#"': tags.operator,
  '( )': tags.paren,
  '{ } {{ }}': tags.brace,
  ',': tags.separator,
})
