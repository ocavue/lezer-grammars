import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const haxeHighlighting: NodePropSource = styleTags({
  'LineComment BlockComment': tags.comment,
  'package using import as class abstract interface typedef enum function var final macro new Keyword if for while catch in is extern ConversionKeyword':
    tags.keyword,
  'this Super': tags.self,
  TypeName: tags.typeName,
  VariableName: tags.variableName,
  Definition: tags.definition(tags.variableName),
  PropertyName: tags.propertyName,
  'Metadata Directive': tags.meta,
  Number: tags.number,
  Boolean: tags.bool,
  Null: tags.null,
  RegExp: tags.regexp,
  "String StringContent EndQuote '": tags.string,
  Escape: tags.escape,
  ShortInterpolation: tags.special(tags.variableName),
  InterpolationStart: tags.special(tags.brace),
  'Operator "?" "=" "<" ">" "*"': tags.operator,
  '. ?.': tags.derefOperator,
  ', ; :': tags.separator,
  '( )': tags.paren,
  '[ ]': tags.squareBracket,
  '{ }': tags.brace,
})
