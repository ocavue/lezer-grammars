export const FontStyle = {
  NotSet: -1,
  None: 0,
  Italic: 1,
  Bold: 2,
  Underline: 4,
  Strikethrough: 8,
} as const

export type FontStyleValue = number

export type LezerTagName =
  | 'comment'
  | 'lineComment'
  | 'blockComment'
  | 'docComment'
  | 'name'
  | 'variableName'
  | 'definition(variableName)'
  | 'local(variableName)'
  | 'constant(variableName)'
  | 'standard(variableName)'
  | 'special(variableName)'
  | 'function(variableName)'
  | 'function(definition(variableName))'
  | 'standard(function(variableName))'
  | 'typeName'
  | 'definition(typeName)'
  | 'standard(typeName)'
  | 'tagName'
  | 'propertyName'
  | 'definition(propertyName)'
  | 'special(propertyName)'
  | 'function(propertyName)'
  | 'function(definition(propertyName))'
  | 'attributeName'
  | 'special(attributeName)'
  | 'className'
  | 'definition(className)'
  | 'labelName'
  | 'namespace'
  | 'macroName'
  | 'literal'
  | 'string'
  | 'docString'
  | 'character'
  | 'attributeValue'
  | 'special(string)'
  | 'number'
  | 'integer'
  | 'float'
  | 'bool'
  | 'regexp'
  | 'escape'
  | 'color'
  | 'url'
  | 'keyword'
  | 'self'
  | 'null'
  | 'atom'
  | 'unit'
  | 'modifier'
  | 'operatorKeyword'
  | 'controlKeyword'
  | 'definitionKeyword'
  | 'moduleKeyword'
  | 'operator'
  | 'derefOperator'
  | 'arithmeticOperator'
  | 'logicOperator'
  | 'bitwiseOperator'
  | 'compareOperator'
  | 'updateOperator'
  | 'definitionOperator'
  | 'typeOperator'
  | 'controlOperator'
  | 'punctuation'
  | 'separator'
  | 'bracket'
  | 'angleBracket'
  | 'squareBracket'
  | 'paren'
  | 'brace'
  | 'special(brace)'
  | 'content'
  | 'heading'
  | 'heading1'
  | 'heading2'
  | 'heading3'
  | 'heading4'
  | 'heading5'
  | 'heading6'
  | 'contentSeparator'
  | 'list'
  | 'quote'
  | 'emphasis'
  | 'strong'
  | 'link'
  | 'monospace'
  | 'strikethrough'
  | 'inserted'
  | 'deleted'
  | 'changed'
  | 'invalid'
  | 'meta'
  | 'documentMeta'
  | 'annotation'
  | 'processingInstruction'

export interface LezerTokenStyle {
  color?: string
  fontStyle?: FontStyleValue
}

export interface LezerTheme {
  name: string
  displayName?: string
  type: 'light' | 'dark'
  fg: string
  bg: string
  styles: Partial<Record<LezerTagName, LezerTokenStyle>>
}

export interface BundledThemeInfo<Name extends string = string> {
  id: Name
  displayName: string
  type: 'light' | 'dark'
}

export interface RawTextMateTokenSetting {
  foreground?: string
  background?: string
  fontStyle?: string
}

export interface RawTextMateTokenColor {
  name?: string
  scope?: string | readonly string[]
  settings?: RawTextMateTokenSetting
}

export interface RawTextMateTheme {
  name?: string
  displayName?: string
  type?: string
  fg?: string
  bg?: string
  colors?: Record<string, string | undefined>
  tokenColors?: readonly RawTextMateTokenColor[]
  settings?: readonly RawTextMateTokenColor[]
}
