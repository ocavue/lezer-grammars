import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'
export const ocamlHighlighting: NodePropSource = styleTags({
  'functor class object method inherit initializer new let rec and in if then else fun function match with try when for to downto do done while assert lazy begin end as exception open include module type struct sig val external of private mutable':
    tags.keyword,
  'true false': tags.bool,
  'LetOperator AndOperator Equal Colon Arrow Bar Cons Assign Update Power Multiply Sign Add Concat Compare AndOp OrOp Prefix Question or mod land lor lxor lsl lsr asr':
    tags.operator,
  Comment: tags.blockComment,
  Directive: tags.meta,
  VariableName: tags.variableName,
  'Constructor TypeName TypeVariable': tags.typeName,
  'Property Label LabelColon': tags.propertyName,
  'QuotedString String': tags.string,
  Character: tags.character,
  Number: tags.number,
  'AttributeOpen ExtensionName ExtensionOpen ItemOpen': tags.meta,
  '"(" ")"': tags.paren,
  '"[" "]" "[|" "|]"': tags.squareBracket,
  '"{" "}"': tags.brace,
  '"," "." ".." "#" ";" ";;" "`"': tags.punctuation,
})
