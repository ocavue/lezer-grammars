import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const groovyHighlighting: NodePropSource = styleTags({
  'class interface enum trait record "@interface" def var package import extends implements permits throws':
    tags.definitionKeyword,
  'public protected private static final abstract native transient volatile synchronized strictfp sealed':
    tags.modifier,
  'if else for while do switch case default try catch finally return break continue throw assert yield':
    tags.controlKeyword,
  'in as instanceof new "!in" "!instanceof"': tags.operatorKeyword,
  'this super': tags.self,
  null: tags.null,
  'true false': tags.bool,
  Number: tags.number,
  String: tags.string,
  '"\'" "\'\'\'" "\\"" "\\"\\"\\"" "$/" "/$" String/"/"': tags.string,
  Escape: tags.escape,
  '"${" "$"': tags.special(tags.brace),
  'Interpolation/"}"': tags.special(tags.brace),
  'Interpolation/"."': tags.derefOperator,
  LineComment: tags.lineComment,
  BlockComment: tags.blockComment,
  DocComment: tags.docComment,
  Shebang: tags.meta,
  'Annotation/...': tags.meta,
  Label: tags.labelName,
  VariableName: tags.variableName,
  TypeName: tags.typeName,
  PropertyName: tags.propertyName,
  'PropertyName/class PropertyName/in PropertyName/as PropertyName/default PropertyName/new':
    tags.propertyName,
  MethodName: tags.function(tags.definition(tags.variableName)),
  'CallExpression/VariableName CommandExpression/VariableName': tags.function(tags.variableName),
  'CallExpression/MemberExpression/PropertyName CommandExpression/MemberExpression/PropertyName CommandExpression/PropertyName':
    tags.function(tags.propertyName),
  'VariableDeclarator/VariableName Parameter/VariableName': tags.definition(tags.variableName),
  QualifiedName: tags.namespace,
  '"+" "-" "*" "/" "%" "**" "++" "--"': tags.arithmeticOperator,
  '"==" "!=" "===" "!==" "<=" ">=" "<=>" "<" ">"': tags.compareOperator,
  '"&&" "||" "!"': tags.logicOperator,
  '"&" "^" "|" "~" "<<" ">>" ">>>"': tags.bitwiseOperator,
  '"=" "+=" "-=" "*=" "/=" "%=" "**=" "<<=" ">>=" ">>>=" "&=" "^=" "|=" "?="':
    tags.definitionOperator,
  '"=~" "==~" "?:" ".." "..<" "<.." "<..<" "?" "->" ".*" "..."': tags.operator,
  '"." "?." "*." ".&" ".@" "?.@" "*.@" "::"': tags.derefOperator,
  '"," ";" ":"': tags.separator,
  '"(" ")"': tags.paren,
  '"[" "]" "?["': tags.squareBracket,
  '"{" "}"': tags.brace,
  'TypeArguments/"<" TypeArguments/">" TypeParameters/"<" TypeParameters/">"': tags.angleBracket,
})
