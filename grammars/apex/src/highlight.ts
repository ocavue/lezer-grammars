import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const apexHighlighting: NodePropSource = styleTags({
  LineComment: tags.lineComment,
  BlockComment: tags.blockComment,
  String: tags.string,
  'Number DateRange! DateLiteral DateTimeLiteral': tags.number,
  Boolean: tags.bool,
  Null: tags.null,
  'VariableName!': tags.variableName,
  'Definition!': tags.definition(tags.variableName),
  'TypeName!': tags.typeName,
  'QueryName Property!': tags.propertyName,
  'Annotation/Property @': tags.annotation,
  'Class Interface Extends Implements Enum Trigger': tags.definitionKeyword,
  'On If Else For While Do Try Catch Finally Throw Switch When Return Control': tags.controlKeyword,
  'InstanceOf New': tags.operatorKeyword,
  'Merge Upsert RunAs Dml Access Timing Select Find From QueryKeyword': tags.keyword,
  Modifier: tags.modifier,
  'Operator Unary UpdateOp "=" "<" ">" "+" "-" "=>" "?" ":"': tags.operator,
  '"." "?."': tags.derefOperator,
  '( )': tags.paren,
  '[ ]': tags.squareBracket,
  '{ }': tags.brace,
  ',': tags.separator,
  ';': tags.punctuation,
})
