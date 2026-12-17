import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const rbsHighlighting: NodePropSource = styleTags({
  Comment: tags.lineComment,
  Annotation: tags.meta,
  'use as class module interface type end def public private attr_reader attr_writer attr_accessor include extend prepend alias unchecked in out singleton':
    tags.keyword,
  'self Receiver': tags.self,
  'instance bool untyped top bot void': tags.standard(tags.typeName),
  nil: tags.null,
  'true false': tags.bool,
  'TypeName Constant Namespace': tags.typeName,
  'ConstantDeclaration/Constant': tags.constant(tags.variableName),
  MethodName: tags.function(tags.propertyName),
  Label: tags.propertyName,
  'VariableName InstanceVariable ClassVariable GlobalVariable': tags.variableName,
  Integer: tags.integer,
  String: tags.string,
  Symbol: tags.literal,
  '"->" "=>" "=" "<" ">" "|" "&" "?" "^" "*" "**" "..."': tags.operator,
  '":" ","': tags.separator,
  '( )': tags.paren,
  '[ ]': tags.squareBracket,
  '{ }': tags.brace,
})
