import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const turtleHighlighting: NodePropSource = styleTags({
  Comment: tags.lineComment,
  'AtBase AtPrefix Base Prefix TypeKeyword': tags.keyword,
  Namespace: tags.namespace,
  IRI: tags.url,
  PrefixedName: tags.url,
  'Predicate/PrefixedName Predicate/IRI': tags.propertyName,
  BlankNodeLabel: tags.variableName,
  String: tags.string,
  Escape: tags.escape,
  LanguageTag: tags.labelName,
  Boolean: tags.bool,
  Integer: tags.integer,
  'Decimal Double': tags.float,
  '"^^"': tags.operator,
  '"." ";" ","': tags.separator,
  '( )': tags.paren,
  '[ ]': tags.squareBracket,
})
