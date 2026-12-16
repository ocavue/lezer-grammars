import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const svelteHighlighting: NodePropSource = styleTags({
  'Text IncompleteTag IncompleteCloseTag': tags.content,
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
  LineComment: tags.lineComment,
  BlockComment: tags.blockComment,
  DirectiveName: tags.keyword,
  DirectiveTarget: tags.attributeName,
  DirectiveModifier: tags.modifier,
  'Directive/":" Directive/"|"': tags.punctuation,
  BlockKeyword: tags.controlKeyword,
  MismatchedBlockTag: tags.invalid,
  VariableDefinition: tags.definition(tags.variableName),
  '"{#" "{:" "{/" "{@" "{" "}" "{..."': tags.brace,
  '( )': tags.paren,
  ',': tags.separator,
})
