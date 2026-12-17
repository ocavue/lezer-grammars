import type { NodePropSource } from '@lezer/common'
import { styleTags, tags as t } from '@lezer/highlight'

export const highlighting: NodePropSource = styleTags({
  'as break case catch class const continue default delete do each else extends finally for function if implements import in include instanceof interface internal is namespace new package private protected public return static super switch this throw try typeof use var void while with xml':
    t.keyword,
  'Modifier Accessor': t.keyword,
  VariableDefinition: t.definition(t.variableName),
  'true false': t.bool,
  null: t.null,
  Label: t.labelName,
  VariableName: t.variableName,
  PropertyName: t.propertyName,
  TypeName: t.typeName,
  'MetadataName!': t.meta,
  LineComment: t.lineComment,
  'BlockComment XMLComment': t.blockComment,
  ProcessingInstruction: t.processingInstruction,
  TagName: t.tagName,
  AttributeName: t.attributeName,
  'String XMLText CData': t.string,
  Number: t.number,
  RegExp: t.regexp,
  'AssignOp "="': t.definitionOperator,
  '"+" "-" "*" "/" "%" "++" "--"': t.arithmeticOperator,
  '"!" "&&" "||"': t.logicOperator,
  '"^" "&" "|" "~" "<<" ">>" ">>>"': t.bitwiseOperator,
  '"<" ">" "<=" ">=" "==" "!=" "===" "!=="': t.compareOperator,
  '":" "?" "::" "@" "." ".." "..." ".<" "</" "/>"': t.punctuation,
  '"," ";"': t.separator,
  '( )': t.paren,
  '[ ]': t.squareBracket,
  '{ }': t.brace,
})
