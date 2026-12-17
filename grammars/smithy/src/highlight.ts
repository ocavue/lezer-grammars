import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const smithyHighlighting: NodePropSource = styleTags({
  Comment: tags.lineComment,
  'Keyword SimpleType': tags.keyword,
  Namespace: tags.namespace,
  TypeName: tags.definition(tags.typeName),
  'ShapeId AbsoluteShapeId MemberId': tags.typeName,
  'PropertyName ElidedMember': tags.propertyName,
  'String TextBlock': tags.string,
  'MemberIndex Number': tags.number,
  Boolean: tags.bool,
  Null: tags.null,
  'Tag "@" "$"': tags.annotation,
  '"=" ":="': tags.definitionOperator,
  '"," ":"': tags.separator,
  '[ ]': tags.squareBracket,
  '{ }': tags.brace,
  '( )': tags.paren,
})
