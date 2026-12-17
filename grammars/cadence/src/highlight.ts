import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const cadenceHighlighting: NodePropSource = styleTags({
  LineComment: tags.lineComment,
  'BlockComment!': tags.blockComment,
  'access all account mapping entitlement include import from contract resource struct enum attachment interface event init view fun let var transaction prepare execute pre post auth':
    tags.definitionKeyword,
  'return if else while for in switch case default emit break continue remove': tags.controlKeyword,
  'create destroy as attach to': tags.operatorKeyword,
  self: tags.self,
  'true false': tags.bool,
  nil: tags.null,
  VariableName: tags.variableName,
  Definition: tags.definition(tags.variableName),
  'Property! Label': tags.propertyName,
  TypeName: tags.typeName,
  Integer: tags.integer,
  FixedPoint: tags.float,
  String: tags.string,
  Escape: tags.escape,
  InterpolationStart: tags.special(tags.string),
  'Path!': tags.string,
  '"=" "<-" "<-!" "<->" "->"': tags.definitionOperator,
  '"+" "-" "*" "/" "%" "==" "!=" "<" ">" "<=" ">=" "<<" "&" "|" "^" "&&" "||" "!" "?" "??" "@"':
    tags.operator,
  '"." "?."': tags.derefOperator,
  ', : ;': tags.separator,
  '( )': tags.paren,
  '[ ]': tags.squareBracket,
  '{ }': tags.brace,
})
