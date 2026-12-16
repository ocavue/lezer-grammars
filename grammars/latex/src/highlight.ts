import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const latexHighlighting: NodePropSource = styleTags({
  'BeginKeyword EndKeyword StructureKeyword VerbKeyword': tags.keyword,
  DefinitionKeyword: tags.definitionKeyword,
  CommandName: tags.macroName,
  EnvName: tags.className,
  'SectionTitle/Text': tags.heading,
  ControlSymbol: tags.escape,
  Parameter: tags.special(tags.variableName),
  Comment: tags.lineComment,
  'VerbatimText VerbatimContent': tags.string,
  'CommentEnvironment/VerbatimContent': tags.blockComment,
  MathText: tags.special(tags.string),
  '"$" "$$" "\\\\(" "\\\\)" "\\\\[" "\\\\]"': tags.processingInstruction,
  '"\\\\\\\\" "&"': tags.separator,
  '"~" "^" "_" "*"': tags.operator,
  '"{" "}"': tags.brace,
  '"[" "]"': tags.squareBracket,
})
