import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'
export const highlighting: NodePropSource = styleTags({
  'StartTag EndTag SelfClose StartClose': tags.angleBracket,
  TagName: tags.tagName,
  AttributeName: tags.attributeName,
  Shorthand: tags.className,
  'Assign Spread Pipe Slash': tags.operator,
  'StartPlaceholder Dollar TextStart': tags.special(tags.brace),
  'StaticKeyword StyleKeyword WithKeyword': tags.keyword,
  Comment: tags.comment,
  DoctypeDecl: tags.meta,
  EntityReference: tags.character,
  'Binding Parameters MethodParameters': tags.definition(tags.variableName),
  TypeArguments: tags.typeName,
  '"{" "}"': tags.brace,
})
