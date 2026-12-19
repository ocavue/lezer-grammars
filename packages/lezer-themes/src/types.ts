// Bitmask values match `FontStyle` in `vscode-textmate`:
// https://github.com/microsoft/vscode-textmate/blob/v9.4.0/src/theme.ts#L356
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
  | 'variableName'
  | 'definition(variableName)'
  | 'constant(variableName)'
  | 'standard(variableName)'
  | 'special(variableName)'
  | 'function(variableName)'
  | 'standard(function(variableName))'
  | 'typeName'
  | 'standard(typeName)'
  | 'tagName'
  | 'propertyName'
  | 'definition(propertyName)'
  | 'special(propertyName)'
  | 'function(propertyName)'
  | 'attributeName'
  | 'className'
  | 'labelName'
  | 'namespace'
  | 'macroName'
  | 'literal'
  | 'string'
  | 'docString'
  | 'number'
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
  | 'definitionKeyword'
  | 'moduleKeyword'
  | 'operator'
  | 'derefOperator'
  | 'logicOperator'
  | 'updateOperator'
  | 'definitionOperator'
  | 'punctuation'
  | 'separator'
  | 'angleBracket'
  | 'special(brace)'
  | 'heading'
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
