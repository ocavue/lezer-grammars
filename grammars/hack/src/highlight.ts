import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const hackHighlighting: NodePropSource = styleTags({
  'class interface trait enum function type newtype newctx case/type const var namespace module xhp attribute children category ctx':
    tags.definitionKeyword,
  'abstract final public protected private internal static async readonly inout optional named absent reify lateinit required file':
    tags.modifier,
  'use include include_once require require_once package extends implements where with super':
    tags.moduleKeyword,
  'as is ?as new clone nameof await delay print isset unset eval list tuple shape':
    tags.operatorKeyword,
  'if else for foreach while do switch case default match break continue fallthrough return yield throw try catch finally using concurrent echo':
    tags.controlKeyword,
  'this self parent ThisVariable': tags.self,
  Boolean: tags.bool,
  null: tags.null,
  empty: tags.atom,
  'PredefinedType vec dict keyset varray darray': tags.standard(tags.typeName),
  OpenTag: tags.processingInstruction,
  'LineComment Hashbang': tags.lineComment,
  'BlockComment XHPComment': tags.blockComment,
  'String Heredoc Nowdoc HeredocStart HeredocEnd "\'"': tags.string,
  '"\\""': tags.string,
  Escape: tags.escape,
  Number: tags.number,
  'PrefixedString/Name': tags.special(tags.string),
  'Name VariableName': tags.variableName,
  'DynamicVariable/"$" PipeVariable': tags.special(tags.variableName),
  NamespaceName: tags.namespace,
  ModuleName: tags.namespace,
  TypeName: tags.typeName,
  TypeDefinition: tags.definition(tags.typeName),
  'ScopedExpression/Name ScopedExpression/QualifiedName/Name ScopedExpression/GenericExpression/Name ScopedExpression/GenericExpression/QualifiedName/Name':
    tags.className,
  'NewExpression/Name NewExpression/QualifiedName/Name NewExpression/GenericExpression/Name NewExpression/GenericExpression/QualifiedName/Name':
    tags.className,
  'CollectionExpression/Name CollectionExpression/QualifiedName/Name CollectionExpression/GenericExpression/Name':
    tags.className,
  'EnumClassLabel/Name EnumClassLabel/QualifiedName/Name NameofExpression/Name NameofExpression/QualifiedName/Name':
    tags.className,
  'ScopedExpression/static NewExpression/static NameofExpression/static': tags.self,
  'CallExpression/Name CallExpression/QualifiedName/Name CallExpression/GenericExpression/Name CallExpression/GenericExpression/QualifiedName/Name':
    tags.function(tags.variableName),
  'CallExpression/MemberExpression/PropertyName CallExpression/ScopedExpression/PropertyName CallExpression/GenericExpression/MemberExpression/PropertyName CallExpression/GenericExpression/ScopedExpression/PropertyName MethodName':
    tags.function(tags.propertyName),
  FunctionDefinition: tags.function(tags.definition(tags.variableName)),
  ConstantDefinition: tags.constant(tags.definition(tags.variableName)),
  'PropertyName ArgumentName': tags.propertyName,
  LabelName: tags.labelName,
  'Attribute/Name Attribute/QualifiedName/Name': tags.annotation,
  XHPTagName: tags.tagName,
  'XHPAttributeName XHPCategoryName': tags.attributeName,
  XHPText: tags.content,
  '"=" "+=" "-=" "*=" "/=" "%=" "**=" ".=" "&=" "|=" "^=" "<<=" ">>=" "??="': tags.updateOperator,
  '"==" "===" "!=" "!==" "<=" ">=" "<=>" BinaryExpression/"<" BinaryExpression/">"':
    tags.compareOperator,
  '"+" "-" "*" "/" "%" "**" "++" "--"': tags.arithmeticOperator,
  '"&" "|" "^" "~" BinaryExpression/"<<" BinaryExpression/">>"': tags.bitwiseOperator,
  '"&&" "||" "!"': tags.logicOperator,
  '"?" "??" "?:" "|>" "|?>" "=>" "==>" "..." "@" "#"': tags.operator,
  'TypeArguments/"<" TypeArguments/">" TypeParameters/"<" TypeParameters/">"': tags.angleBracket,
  'XHPOpenTag/"<" XHPOpenTag/">" XHPSelfClosingTag/"<" XHPCloseTag/">" "</" "/>"':
    tags.angleBracket,
  'AttributeList/"<<" AttributeList/">>" FileAttributeList/"<<" FileAttributeList/">>"':
    tags.angleBracket,
  '"." "->" "?->" "::"': tags.derefOperator,
  '"," ";" ":" "\\\\"': tags.separator,
  '"(" ")"': tags.paren,
  '"[" "]"': tags.squareBracket,
  '"{" "${" "}" "`"': tags.brace,
})
