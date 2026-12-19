import type { LezerTheme, LezerThemeRule } from '../src/types.ts'

import { getParentTagNames, ORDERED_TAG_NAMES, TAG_BY_NAME, TAG_SCOPES } from './tag-map.ts'

const FontStyle = {
  None: 0,
  Italic: 1,
  Bold: 2,
  Underline: 4,
  Strikethrough: 8,
} as const

type FontStyleValue = number

interface TokenStyle {
  color?: string
  fontStyle?: FontStyleValue
}

interface RawTextMateTokenSetting {
  foreground?: string
  background?: string
  fontStyle?: string
}

interface RawTextMateTokenColor {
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

const VSCODE_FALLBACK_EDITOR_FG = { light: '#333333', dark: '#bbbbbb' } as const
const VSCODE_FALLBACK_EDITOR_BG = { light: '#fffffe', dark: '#1e1e1e' } as const

const FONT_STYLE_FLAGS: Record<string, number> = {
  italic: FontStyle.Italic,
  bold: FontStyle.Bold,
  underline: FontStyle.Underline,
  strikethrough: FontStyle.Strikethrough,
}

interface ExpandedRule {
  selector: string
  order: number
  foreground?: string
  fontStyle?: FontStyleValue
}

function parseFontStyle(raw: string): FontStyleValue {
  const normalized = raw.trim().toLowerCase()
  if (!normalized || normalized === 'normal' || normalized === 'regular') {
    return FontStyle.None
  }
  let mask = FontStyle.None as number
  for (const part of normalized.split(/\s+/)) {
    mask |= FONT_STYLE_FLAGS[part] ?? 0
  }
  return mask
}

function expandRules(tokenColors: readonly RawTextMateTokenColor[]): ExpandedRule[] {
  const expanded: ExpandedRule[] = []
  for (let order = 0; order < tokenColors.length; order++) {
    const entry = tokenColors[order]
    if (!entry.scope || !entry.settings) {
      continue
    }
    const foreground = entry.settings.foreground || undefined
    const fontStyle =
      entry.settings.fontStyle !== undefined ? parseFontStyle(entry.settings.fontStyle) : undefined
    if (foreground === undefined && fontStyle === undefined) {
      continue
    }

    const rawScopes = typeof entry.scope === 'string' ? [entry.scope] : entry.scope
    for (const rawScope of rawScopes) {
      for (const piece of rawScope.split(',')) {
        const selector = piece.trim()
        if (!selector || selector.includes(' ') || selector.startsWith('-')) {
          continue
        }
        expanded.push({ selector, order, foreground, fontStyle })
      }
    }
  }
  return expanded
}

function matchScope(rules: readonly ExpandedRule[], scope: string): TokenStyle {
  let color: string | undefined
  let fontStyle: FontStyleValue | undefined
  let bestColorScore = -1
  let bestColorOrder = -1
  let bestFontScore = -1
  let bestFontOrder = -1

  for (const rule of rules) {
    const sel = rule.selector
    if (scope !== sel && !scope.startsWith(`${sel}.`)) {
      continue
    }
    const score = sel.length
    if (
      rule.foreground !== undefined &&
      (score > bestColorScore || (score === bestColorScore && rule.order >= bestColorOrder))
    ) {
      bestColorScore = score
      bestColorOrder = rule.order
      color = rule.foreground
    }
    if (
      rule.fontStyle !== undefined &&
      (score > bestFontScore || (score === bestFontScore && rule.order >= bestFontOrder))
    ) {
      bestFontScore = score
      bestFontOrder = rule.order
      fontStyle = rule.fontStyle
    }
  }

  const style: TokenStyle = {}
  if (color !== undefined) {
    style.color = color
  }
  if (fontStyle !== undefined) {
    style.fontStyle = fontStyle
  }
  return style
}

function resolveScopeList(
  rules: readonly ExpandedRule[],
  scopes: readonly string[],
): TokenStyle | undefined {
  let color: string | undefined
  let fontStyle: FontStyleValue | undefined

  for (const scope of scopes) {
    const matched = matchScope(rules, scope)
    color ??= matched.color
    fontStyle ??= matched.fontStyle
    if (color !== undefined && fontStyle !== undefined) {
      break
    }
  }

  if (color === undefined && fontStyle === undefined) {
    return undefined
  }
  const result: TokenStyle = {}
  if (color !== undefined) {
    result.color = color
  }
  if (fontStyle !== undefined) {
    result.fontStyle = fontStyle
  }
  return result
}

function toRules(styles: Record<string, TokenStyle | undefined>, fg: string): LezerThemeRule[] {
  const groups = new Map<string, { style: TokenStyle; names: string[] }>()
  for (const name of Object.keys(TAG_SCOPES)) {
    const style = styles[name]
    if (!style) {
      continue
    }
    const key = `${style.color ?? ''}|${style.fontStyle ?? FontStyle.None}`
    const group = groups.get(key)
    if (group) {
      group.names.push(name)
    } else {
      groups.set(key, { style, names: [name] })
    }
  }

  const rules: LezerThemeRule[] = []
  for (const { style, names } of groups.values()) {
    const tags = names.map((name) => TAG_BY_NAME.get(name)!)
    const fontStyle = style.fontStyle ?? FontStyle.None
    const rule: LezerThemeRule = { tag: tags.length === 1 ? tags[0] : tags }
    if (style.color !== undefined) {
      rule.color = style.color
    } else if (fontStyle === FontStyle.None) {
      rule.color = fg
    }
    if (fontStyle & FontStyle.Italic) {
      rule.fontStyle = 'italic'
    }
    if (fontStyle & FontStyle.Bold) {
      rule.fontWeight = 'bold'
    }
    if (fontStyle & FontStyle.Strikethrough) {
      rule.textDecoration = 'line-through'
    } else if (fontStyle & FontStyle.Underline) {
      rule.textDecoration = 'underline'
    }
    rules.push(rule)
  }
  return rules
}

function sameStyle(a: TokenStyle | undefined, b: TokenStyle | undefined): boolean {
  return a?.color === b?.color && a?.fontStyle === b?.fontStyle
}

export function fromTextMateTheme(rawTheme: RawTextMateTheme): LezerTheme {
  const rules = rawTheme.tokenColors ?? rawTheme.settings ?? []
  const type: 'light' | 'dark' = rawTheme.type === 'light' ? 'light' : 'dark'
  const globalSetting = rules.find((rule) => !rule.name && !rule.scope)?.settings

  const fg =
    rawTheme.fg ??
    globalSetting?.foreground ??
    rawTheme.colors?.['editor.foreground'] ??
    VSCODE_FALLBACK_EDITOR_FG[type]
  const bg =
    rawTheme.bg ??
    globalSetting?.background ??
    rawTheme.colors?.['editor.background'] ??
    VSCODE_FALLBACK_EDITOR_BG[type]

  const expanded = expandRules(rules)
  const styles: Record<string, TokenStyle | undefined> = {}

  for (const tag of ORDERED_TAG_NAMES) {
    const resolved = resolveScopeList(expanded, TAG_SCOPES[tag])
    if (!resolved) {
      continue
    }

    let inherited: TokenStyle | undefined
    for (const parent of getParentTagNames(tag)) {
      const parentStyle = styles[parent]
      if (parentStyle !== undefined) {
        inherited = parentStyle
        break
      }
    }

    resolved.color ??= inherited?.color
    if (
      resolved.fontStyle === FontStyle.None &&
      (inherited?.fontStyle === undefined || inherited.fontStyle === FontStyle.None)
    ) {
      delete resolved.fontStyle
    }

    if (resolved.color === undefined && resolved.fontStyle === undefined) {
      continue
    }
    if (sameStyle(resolved, inherited)) {
      continue
    }
    if (!inherited && resolved.color === fg && resolved.fontStyle === undefined) {
      continue
    }

    styles[tag] = resolved
  }

  const theme: LezerTheme = {
    name: rawTheme.name ?? 'unnamed',
    displayName: rawTheme.displayName ?? rawTheme.name ?? 'unnamed',
    type,
    fg,
    bg,
    rules: toRules(styles, fg),
  }
  return theme
}
