import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const rstHighlighting: NodePropSource = styleTags({
  Title: tags.heading,
  'Transition TableBorder LineMark Bullet Enumerator': tags.processingInstruction,
  Comment: tags.blockComment,
  'CodeBlock LiteralBlock Literal': tags.string,
  DirectiveName: tags.keyword,
  'FieldName TargetName CitationLabel FootnoteLabel': tags.labelName,
  Emphasis: tags.emphasis,
  Strong: tags.strong,
  'Reference URL FootnoteReference CitationReference': tags.link,
  InterpretedText: tags.special(tags.string),
  SubstitutionReference: tags.variableName,
  Escape: tags.escape,
})
