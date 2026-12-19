import type { Tag } from '@lezer/highlight'

export interface LezerThemeRule {
  tag: Tag | readonly Tag[]
  color?: string
  fontStyle?: 'italic'
  fontWeight?: 'bold'
  textDecoration?: 'underline' | 'line-through'
}

export interface LezerTheme {
  name: string
  displayName: string
  type: 'light' | 'dark'
  fg: string
  bg: string
  rules: readonly LezerThemeRule[]
}

export interface BundledThemeInfo<Name extends string = string> {
  id: Name
  displayName: string
  type: 'light' | 'dark'
}
