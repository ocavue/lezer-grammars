import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const stylusHighlighting: NodePropSource = styleTags({
  Comment: tags.comment,
  'AtKeyword Keyword': tags.keyword,
  VariableName: tags.definition(tags.variableName),
  Ident: tags.variableName,
  'Selector/Ident SelectorParens/Ident': tags.tagName,
  ClassSelector: tags.className,
  PseudoSelector: tags.attributeName,
  'IdSelector ParentSelector': tags.labelName,
  'PropertyPart PropertyLookup': tags.propertyName,
  FunctionName: tags.function(tags.variableName),
  Unit: tags.number,
  Color: tags.color,
  Boolean: tags.bool,
  Null: tags.null,
  Escape: tags.escape,
  'Url String': tags.string,
  'Operator AssignOp Symbol': tags.operator,
  '( )': tags.paren,
  '[ ]': tags.squareBracket,
  '{ }': tags.brace,
  '"," ":" "." ";"': tags.separator,
})
