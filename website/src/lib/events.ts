import type { GrammarMeta } from 'virtual:lezer-grammars'

export const THEME_STORAGE_KEY = 'lezer-grammars-theme'
export const BASE_DOCUMENT_TITLE = 'lezer-grammars: Incremental Lezer Grammars for Every Language'

const SELECT_LANGUAGE_EVENT = 'lezer:select-language'
const LANGUAGE_CHANGED_EVENT = 'lezer:language-changed'
const OPEN_QUICKSTART_EVENT = 'lezer:open-quickstart'
const OPEN_COMMAND_EVENT = 'lezer:open-command'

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

declare global {
  interface WindowEventMap {
    'lezer:select-language': CustomEvent<SelectLanguageDetail>
    'lezer:language-changed': CustomEvent<LanguageChangedDetail>
    'lezer:open-quickstart': CustomEvent<OpenQuickStartDetail>
    'lezer:open-command': CustomEvent<undefined>
  }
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

export function dispatchSelectLanguage(detail: SelectLanguageDetail): void {
  document.documentElement.dataset.pendingSelectLang = detail.id
  if (detail.scrollToShowcase) {
    scrollElementIntoView(document.getElementById('showcase'), 'start')
  }
  window.dispatchEvent(new CustomEvent<SelectLanguageDetail>(SELECT_LANGUAGE_EVENT, { detail }))
}

export function consumePendingSelectLanguage(): string | null {
  const pending = document.documentElement.dataset.pendingSelectLang ?? null
  delete document.documentElement.dataset.pendingSelectLang
  return pending
}

export function dispatchLanguageChanged(detail: LanguageChangedDetail): void {
  document.documentElement.dataset.activeLang = detail.id
  window.dispatchEvent(new CustomEvent<LanguageChangedDetail>(LANGUAGE_CHANGED_EVENT, { detail }))
}

export function getActiveLanguageFromDom(): string | null {
  return document.documentElement.dataset.activeLang ?? null
}

export function dispatchOpenQuickStart(tabId?: string): void {
  if (tabId) {
    document.documentElement.dataset.pendingQuickstartTab = tabId
  }
  scrollElementIntoView(document.getElementById('quickstart'), 'start')
  window.dispatchEvent(
    new CustomEvent<OpenQuickStartDetail>(OPEN_QUICKSTART_EVENT, {
      detail: { tabId },
    }),
  )
}

export function consumePendingQuickStartTab(): string | null {
  const pending = document.documentElement.dataset.pendingQuickstartTab ?? null
  delete document.documentElement.dataset.pendingQuickstartTab
  return pending
}

export function dispatchOpenCommand(): void {
  window.dispatchEvent(new CustomEvent(OPEN_COMMAND_EVENT))
}

export function onSelectLanguage(handler: (detail: SelectLanguageDetail) => void): () => void {
  const listener = (event: WindowEventMap['lezer:select-language']): void => {
    handler(event.detail)
  }
  window.addEventListener(SELECT_LANGUAGE_EVENT, listener)
  return () => {
    window.removeEventListener(SELECT_LANGUAGE_EVENT, listener)
  }
}

export function onLanguageChanged(handler: (detail: LanguageChangedDetail) => void): () => void {
  const listener = (event: WindowEventMap['lezer:language-changed']): void => {
    handler(event.detail)
  }
  window.addEventListener(LANGUAGE_CHANGED_EVENT, listener)
  return () => {
    window.removeEventListener(LANGUAGE_CHANGED_EVENT, listener)
  }
}

export function onOpenQuickStart(handler: (detail: OpenQuickStartDetail) => void): () => void {
  const listener = (event: WindowEventMap['lezer:open-quickstart']): void => {
    handler(event.detail)
  }
  window.addEventListener(OPEN_QUICKSTART_EVENT, listener)
  return () => {
    window.removeEventListener(OPEN_QUICKSTART_EVENT, listener)
  }
}

export function onOpenCommand(handler: () => void): () => void {
  const listener = (): void => {
    handler()
  }
  window.addEventListener(OPEN_COMMAND_EVENT, listener)
  return () => {
    window.removeEventListener(OPEN_COMMAND_EVENT, listener)
  }
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (!('clipboard' in navigator) || typeof navigator.clipboard.writeText !== 'function') {
    return false
  }
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}

export function getOriginLabel(grammar: Pick<GrammarMeta, 'origin' | 'upstream'>): string {
  if (grammar.origin === 'custom') return 'Custom'
  if (grammar.upstream?.startsWith('@codemirror/')) return '@codemirror'
  return '@lezer'
}
