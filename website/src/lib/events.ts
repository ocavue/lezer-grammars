import type { GrammarMeta } from 'virtual:lezer-grammars'

export const SELECT_LANGUAGE_EVENT = 'lezer:select-language'
export const LANGUAGE_CHANGED_EVENT = 'lezer:language-changed'
export const OPEN_QUICKSTART_EVENT = 'lezer:open-quickstart'
export const OPEN_COMMAND_EVENT = 'lezer:open-command'

export interface SelectLanguageDetail {
  id: string
  scrollToShowcase?: boolean
}

export interface LanguageChangedDetail {
  id: string
}

export interface OpenQuickStartDetail {
  tabId?: string
}

export function dispatchSelectLanguage(detail: SelectLanguageDetail): void {
  window.dispatchEvent(new CustomEvent<SelectLanguageDetail>(SELECT_LANGUAGE_EVENT, { detail }))
}

export function dispatchLanguageChanged(detail: LanguageChangedDetail): void {
  window.dispatchEvent(new CustomEvent<LanguageChangedDetail>(LANGUAGE_CHANGED_EVENT, { detail }))
}

export function dispatchOpenCommand(): void {
  window.dispatchEvent(new CustomEvent(OPEN_COMMAND_EVENT))
}

function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function scrollElementIntoView(
  element: Element | null,
  block: ScrollLogicalPosition = 'start',
): void {
  if (!element) return
  element.scrollIntoView({
    behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    block,
  })
}

export function getOriginLabel(grammar: Pick<GrammarMeta, 'origin' | 'upstream'>): string {
  if (grammar.origin === 'custom') return 'Custom'
  if (grammar.upstream?.startsWith('@codemirror/')) return '@codemirror'
  return '@lezer'
}
