import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const wikitextHighlighting: NodePropSource = styleTags({
  'Heading/...': tags.heading,
  'HeadingMark QuoteMark ListMark DefinitionMark PreMark': tags.processingInstruction,
  HorizontalRule: tags.contentSeparator,
  BoldText: tags.strong,
  ItalicText: tags.emphasis,
  BoldItalicText: [tags.strong, tags.emphasis],
  Comment: tags.blockComment,
  'TemplateOpen TemplateClose ArgumentOpen ArgumentClose': tags.brace,
  'LinkOpen LinkClose ExtLinkOpen ExtLinkClose': tags.squareBracket,
  'TemplatePipe ArgumentPipe LinkPipe FunctionColon': tags.separator,
  'Equals Is': tags.definitionOperator,
  TemplateName: tags.macroName,
  'MagicWord BehaviorSwitch': tags.atom,
  'Modifier FunctionName RedirectKeyword Signature': tags.keyword,
  ParameterName: tags.propertyName,
  ArgumentName: tags.special(tags.variableName),
  'LinkTarget LinkText LinkTrail': tags.link,
  URL: tags.url,
  Entity: tags.character,
  'StartTag StartCloseTag EndTag SelfCloseEndTag': tags.angleBracket,
  TagName: tags.tagName,
  AttributeName: tags.attributeName,
  AttributeValue: tags.attributeValue,
  'TableStart TableEnd RowMark CaptionMark CellMark HeaderMark CellAttrPipe': tags.separator,
})
