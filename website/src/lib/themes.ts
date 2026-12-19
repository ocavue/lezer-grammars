import type { Tree } from '@lezer/common'
import { highlightTree, tagHighlighter } from '@lezer/highlight'
import type { LezerTheme, LezerThemeRule } from 'lezer-themes'

import { escapeHTML } from './highlight.ts'
import { findLanguage, type Language } from './languages.ts'

const modules = import.meta.glob<LezerTheme>('../../../packages/lezer-themes/src/themes/*.ts', {
  eager: true,
  import: 'theme',
})

export const themes: LezerTheme[] = Object.values(modules).toSorted((a, b) => { return a.name.localeCompare(b.name) },
)

const GALLERY_LANGUAGE_IDS = [
  'javascript',
  'typescript',
  'python',
  'rust',
  'go',
  'html',
  'css',
  'json',
  'yaml',
  'toml',
  'markdown',
  'bash',
  'sql',
  'diff',
]

export const galleryLanguages: Language[] = GALLERY_LANGUAGE_IDS.map((id) => {
  const language = findLanguage(id)
  if (!language) {
    throw new Error(`The theme gallery needs grammars/${id}`)
  }
  return language
})

export function getThemeHref(theme: LezerTheme): string {
  return `/themes/${theme.name}/`
}

function toCSS(rule: LezerThemeRule): string {
  const declarations: string[] = []
  if (rule.color) {
    declarations.push(`color:${rule.color}`)
  }
  if (rule.fontStyle) {
    declarations.push(`font-style:${rule.fontStyle}`)
  }
  if (rule.fontWeight) {
    declarations.push(`font-weight:${rule.fontWeight}`)
  }
  if (rule.textDecoration) {
    declarations.push(`text-decoration:${rule.textDecoration}`)
  }
  return declarations.join(';')
}

export function renderThemed(text: string, tree: Tree, theme: LezerTheme): string {
  const highlighter = tagHighlighter(
    theme.rules.map((rule, index) => ({ tag: rule.tag, class: String(index) })),
  )
  let html = ''
  let position = 0
  highlightTree(tree, highlighter, (from, to, classes) => {
    const css = classes
      .split(' ')
      .map((index) => toCSS(theme.rules[Number(index)]))
      .join(';')
    html += escapeHTML(text.slice(position, from))
    html += `<span style="${css}">${escapeHTML(text.slice(from, to))}</span>`
    position = to
  })
  return html + escapeHTML(text.slice(position))
}

function parseChannels(color: string): number[] {
  return [1, 3, 5, 7].map((start) => {
    const hex = color.slice(start, start + 2)
    return hex ? Number.parseInt(hex, 16) / 255 : 1
  })
}

function getRelativeLuminance(channels: number[]): number {
  const [r, g, b] = channels.map((value) => {
    return value <= 0.039_28 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function getContrast(color: string, background: string): number {
  const back = parseChannels(background)
  const [r, g, b, alpha] = parseChannels(color)
  const blended = [r, g, b].map((value, index) => value * alpha + back[index] * (1 - alpha))
  const lighter = Math.max(getRelativeLuminance(blended), getRelativeLuminance(back))
  const darker = Math.min(getRelativeLuminance(blended), getRelativeLuminance(back))
  return (lighter + 0.05) / (darker + 0.05)
}

export interface Swatch {
  color: string
  contrast: string
  tags: string
}

export function collectSwatches(theme: LezerTheme): Swatch[] {
  const tagsByColor = new Map<string, string[]>([[theme.fg, []]])
  for (const rule of theme.rules) {
    if (!rule.color) {
      continue
    }
    const names = [rule.tag].flat().map(String)
    tagsByColor.set(rule.color, [...(tagsByColor.get(rule.color) ?? []), ...names])
  }
  return [...tagsByColor].map(([color, names]) => ({
    color,
    contrast: getContrast(color, theme.bg).toFixed(1),
    tags: color === theme.fg ? ['fg', ...names].join(', ') : names.join(', '),
  }))
}
