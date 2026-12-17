import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const mojoHighlighting: NodePropSource = styleTags({
  '__generator_type __mlir_region none __accesses abi thin __extension match case guard where imm deinit lambda def fn raises struct union class trait enum comptime if elif else for while with try except finally pass break continue yield del assert var alias from import return raise mut out read owned inout borrowed ref not and or in is as':
    tags.keyword,
  'True False': tags.bool,
  None: tags.null,
  VariableName: tags.variableName,
  Definition: tags.definition(tags.variableName),
  'StructDefinition/Definition TraitDefinition/Definition EnumDefinition/Definition Type/VariableName':
    tags.typeName,
  'CallExpression/VariableName': tags.function(tags.variableName),
  PropertyName: tags.propertyName,
  'FunctionDefinition/Definition': tags.definition(tags.function(tags.variableName)),
  Comment: tags.lineComment,
  Number: tags.number,
  String: tags.string,
  'Ellipsis Xor ":=" "=" "+" "-" "*" "**" "/" "//" "%" "@" "<<" ">>" "&" "|" "<" ">" "<=" ">=" "==" "!=" "->" "^" "~" AssignOp!':
    tags.operator,
  '"(" ")"': tags.paren,
  '"[" "]"': tags.squareBracket,
  '"{" "}"': tags.brace,
  '":" ";" "," "."': tags.punctuation,
})
