import type { LezerTagName } from './themes.gen.ts'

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

export interface LezerTokenStyle {
  color?: string
  fontStyle?: FontStyleValue
}

export interface LezerTheme {
  name: string
  displayName?: string | undefined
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
