import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const asmHighlighting: NodePropSource = styleTags({
  Comment: tags.lineComment,
  BlockComment: tags.blockComment,
  LineContinuation: tags.escape,
  Label: tags.labelName,
  SymbolDefinition: tags.definition(tags.variableName),
  'Mnemonic Prefix': tags.keyword,
  'Directive PreprocessorDirective': tags.meta,
  Register: tags.special(tags.variableName),
  Identifier: tags.variableName,
  MacroParameter: tags.local(tags.variableName),
  SizeKeyword: tags.typeName,
  Keyword: tags.modifier,
  Number: tags.number,
  String: tags.string,
  'Operator ImmediatePrefix': tags.operator,
  '","': tags.separator,
  '":"': tags.punctuation,
  '"[" "]"': tags.squareBracket,
  '"(" ")"': tags.paren,
  '"{" "}"': tags.brace,
})
