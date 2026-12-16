import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const astroHighlighting: NodePropSource = styleTags({
  'Text RawText IncompleteTag IncompleteCloseTag': tags.content,
  'StartTag StartCloseTag SelfClosingEndTag EndTag': tags.angleBracket,
  TagName: tags.tagName,
  ComponentName: tags.className,
  'MismatchedCloseTag/TagName MismatchedCloseTag/ComponentName': [tags.tagName, tags.invalid],
  AttributeName: tags.attributeName,
  'AttributeValue UnquotedAttributeValue': tags.attributeValue,
  '"\\"" "\'"': tags.attributeValue,
  Is: tags.definitionOperator,
  'EntityReference CharacterReference': tags.character,
  Comment: tags.blockComment,
  DoctypeDecl: tags.documentMeta,
  DirectiveName: tags.keyword,
  DirectiveTarget: tags.attributeName,
  'Directive/":"': tags.punctuation,
  '"---"': tags.processingInstruction,
  '"{" "}" "{..."': tags.brace,
})
