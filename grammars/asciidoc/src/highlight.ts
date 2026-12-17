import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const asciidocHighlighting: NodePropSource = styleTags({
  'Heading/... BlockTitle/...': tags.heading,
  'Comment BlockComment': tags.comment,
  'LiteralBlock ListingBlock PassthroughBlock Monospace Passthrough': tags.literal,
  'BlockAttributes BlockDelimiter TableDelimiter ThematicBreak PageBreak': tags.meta,
  'ListMark ListContinuation CellMark TableCell/Pipe LineBreak': tags.punctuation,
  'DescriptionTerm Anchor': tags.labelName,
  'BlockMacro Macro': tags.macroName,
  'AttributeEntry/Text': tags.string,
  AttributeName: tags.attributeName,
  AttributeReference: tags.variableName,
  AdmonitionMark: tags.keyword,
  CellSpecifier: tags.attributeName,
  Checkbox: tags.atom,
  Strong: tags.strong,
  'Emphasis Highlight Superscript Subscript': tags.emphasis,
  'Link CrossReference': tags.link,
  Escape: tags.escape,
})
