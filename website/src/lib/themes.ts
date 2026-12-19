import { tagHighlighter, tags as t } from '@lezer/highlight'
import type { LezerTheme } from 'lezer-themes'

const modules = import.meta.glob<LezerTheme>('../../../packages/lezer-themes/src/themes/*.ts', {
  eager: true,
  import: 'theme',
})

export const themes: LezerTheme[] = Object.values(modules).toSorted((a, b) => {
  return a.name.localeCompare(b.name)
})

const ACCENT_TAGS = [t.keyword, t.string, t.function(t.variableName)]

export function collectAccents(theme: LezerTheme): string[] {
  const highlighter = tagHighlighter(
    theme.rules.map((rule) => ({ tag: rule.tag, class: rule.color ?? theme.fg })),
  )
  return ACCENT_TAGS.map((tag) => highlighter.style([tag])?.split(' ')[0] ?? theme.fg)
}
