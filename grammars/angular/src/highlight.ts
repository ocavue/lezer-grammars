// Copied from https://github.com/codemirror/lang-angular/blob/55bf1cdebf806484d223c694f8b84584a54d5794/src/angular.ts#L14-L30

import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const angularHighlighting: NodePropSource = styleTags({
  Text: tags.content,
  Is: tags.definitionOperator,
  AttributeName: tags.attributeName,
  'AttributeValue ExpressionAttributeValue StatementAttributeValue': tags.attributeValue,
  Entity: tags.character,
  InvalidEntity: tags.invalid,
  'BoundAttributeName/Identifier': tags.attributeName,
  'EventName/Identifier': tags.special(tags.attributeName),
  'ReferenceName/Identifier': tags.variableName,
  'DirectiveName/Identifier': tags.keyword,
  '{{ }}': tags.brace,
  '( )': tags.paren,
  '[ ]': tags.bracket,
  "# '*'": tags.punctuation,
})
