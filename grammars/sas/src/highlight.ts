import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const sasHighlighting: NodePropSource = styleTags({
  'Keyword DataKeyword ProcKeyword RunKeyword QuitKeyword LinesKeyword Lines4Keyword MacroKeyword MendKeyword MacroDirective':
    tags.keyword,
  'Comment BlockComment MacroComment': tags.blockComment,
  'ProcedureName! MacroName! MacroNameRef QuoteFunction': tags.function(tags.variableName),
  Identifier: tags.variableName,
  MacroVariable: tags.special(tags.variableName),
  'String DataText QuotedText': tags.string,
  'Number Missing': tags.number,
  'Star Operator': tags.operator,
  '( )': tags.paren,
  '[ ]': tags.squareBracket,
  '{ }': tags.brace,
  '"," "." ":" ";" ";;;;" "$" "@" "#"': tags.punctuation,
})
