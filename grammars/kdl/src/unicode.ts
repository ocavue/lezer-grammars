export const SLASH = 47
export const STAR = 42
export const HASH = 35
export const QUOTE = 34
export const BACKSLASH = 92
export const LOWER_R = 114
export const NEWLINE: RegExp = /[\n\r\v\f\u{85}\u{2028}\u{2029}]/u
export const SPACE: RegExp = /[\s\u{85}]/u
export const ENTRY_START: RegExp = /[^\s\u{85}\\/{};=)]/u
