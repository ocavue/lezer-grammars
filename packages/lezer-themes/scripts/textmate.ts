import {
  FontStyle,
  type FontStyleValue,
  type LezerTagName,
  type LezerTheme,
  type LezerTokenStyle,
} from '../src/types.ts'

import { getParentTagNames, ORDERED_TAG_NAMES, TAG_SCOPES } from './tag-map.ts'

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
    if (part === 'italic') {
      mask |= FontStyle.Italic
    } else if (part === 'bold') {
      mask |= FontStyle.Bold
    } else if (part === 'underline') {
      mask |= FontStyle.Underline
    } else if (part === 'strikethrough') {
      mask |= FontStyle.Strikethrough
    }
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

function matchScope(rules: readonly ExpandedRule[], scope: string): LezerTokenStyle {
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

  const style: LezerTokenStyle = {}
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
): LezerTokenStyle | undefined {
  let color: string | undefined
  let fontStyle: FontStyleValue | undefined

  for (const scope of scopes) {
    const matched = matchScope(rules, scope)
    if (color === undefined && matched.color !== undefined) {
      color = matched.color
    }
    if (fontStyle === undefined && matched.fontStyle !== undefined) {
      fontStyle = matched.fontStyle
    }
    if (color !== undefined && fontStyle !== undefined) {
      break
    }
  }

  if (color === undefined && fontStyle === undefined) {
    return undefined
  }
  const result: LezerTokenStyle = {}
  if (color !== undefined) {
    result.color = color
  }
  if (fontStyle !== undefined && fontStyle !== FontStyle.None) {
    result.fontStyle = fontStyle
  } else if (fontStyle === FontStyle.None) {
    result.fontStyle = FontStyle.None
  }
  return result
}

function sameStyle(a: LezerTokenStyle | undefined, b: LezerTokenStyle | undefined): boolean {
  return a?.color === b?.color && a?.fontStyle === b?.fontStyle
}

export function fromTextMateTheme(rawTheme: RawTextMateTheme): LezerTheme {
  const rules = rawTheme.tokenColors ?? rawTheme.settings ?? []
  const type: 'light' | 'dark' = rawTheme.type === 'light' ? 'light' : 'dark'

  let fg = rawTheme.fg
  let bg = rawTheme.bg
  if (!fg || !bg) {
    const globalSetting = rules.find((rule) => !rule.name && !rule.scope)
    if (!fg && globalSetting?.settings?.foreground) {
      fg = globalSetting.settings.foreground
    }
    if (!bg && globalSetting?.settings?.background) {
      bg = globalSetting.settings.background
    }
    if (!fg && rawTheme.colors?.['editor.foreground']) {
      fg = rawTheme.colors['editor.foreground']
    }
    if (!bg && rawTheme.colors?.['editor.background']) {
      bg = rawTheme.colors['editor.background']
    }
    if (!fg) {
      fg = VSCODE_FALLBACK_EDITOR_FG[type]
    }
    if (!bg) {
      bg = VSCODE_FALLBACK_EDITOR_BG[type]
    }
  }

  const expanded = expandRules(rules)
  const styles: Partial<Record<LezerTagName, LezerTokenStyle>> = {}

  for (const tag of ORDERED_TAG_NAMES) {
    const scopes = TAG_SCOPES[tag]
    if (scopes.length === 0) {
      continue
    }
    const resolved = resolveScopeList(expanded, scopes)
    if (!resolved) {
      continue
    }

    let inherited: LezerTokenStyle | undefined
    for (const parent of getParentTagNames(tag)) {
      const parentStyle = styles[parent]
      if (parentStyle !== undefined) {
        inherited = parentStyle
        break
      }
    }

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

  const orderedStyles: Partial<Record<LezerTagName, LezerTokenStyle>> = {}
  for (const tag of Object.keys(TAG_SCOPES) as LezerTagName[]) {
    const style = styles[tag]
    if (style !== undefined) {
      orderedStyles[tag] = style
    }
  }

  const theme: LezerTheme = {
    name: rawTheme.name ?? 'unnamed',
    type,
    fg,
    bg,
    styles: orderedStyles,
  }
  if (rawTheme.displayName) {
    theme.displayName = rawTheme.displayName
  }
  return theme
}
