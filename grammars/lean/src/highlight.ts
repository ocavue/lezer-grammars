import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const leanHighlighting: NodePropSource = styleTags({
  'DeclarationKeyword ClassKeyword Quantifier CommandKeyword Keyword By Tactic': tags.keyword,
  'ImportKeyword NamespaceKeyword SectionKeyword EndKeyword InstanceKeyword ExampleKeyword SyntaxKeyword':
    tags.keyword,
  DirectiveName: tags.meta,
  VariableName: tags.variableName,
  'Definition!': tags.definition(tags.variableName),
  TypeName: tags.typeName,
  Boolean: tags.bool,
  Number: tags.number,
  Char: tags.character,
  'String RawString StringStart StringEnd StringContent': tags.string,
  Escape: tags.escape,
  InterpolationStart: tags.special(tags.brace),
  LineComment: tags.lineComment,
  BlockComment: tags.blockComment,
  DocComment: tags.docComment,
  'Operator ":=" "=>" "→" "←"': tags.operator,
  '":" "," ";" "."': tags.separator,
  '"`(" "(" ")"': tags.paren,
  '"{" "}"': tags.brace,
  '"[" "]" "#[" "@["': tags.squareBracket,
  '"⟨" "⟩"': tags.angleBracket,
})
