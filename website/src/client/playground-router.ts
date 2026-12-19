import {
  defineCustomElement,
  defineProps,
  onMount,
  registerCustomElement,
  type HostElement,
} from '@aria-ui/core'
import type { Parser } from '@lezer/common'
import type { LezerTheme } from 'lezer-themes'

import type { Language } from '../lib/languages.ts'

import { query } from './query.ts'
import { playgroundContext } from './store.ts'

type LanguageData = Pick<Language, 'name' | 'packageName' | 'version' | 'sourceURL' | 'samples'>

const DEFAULT_LANGUAGE = 'typescript'
const DEFAULT_THEMES = { light: 'vitesse-light', dark: 'vitesse-dark' }

const darkQuery = matchMedia('(prefers-color-scheme: dark)')
const parsers = import.meta.glob<Parser>('../../../grammars/*/src/index.ts', { import: 'parser' })
const themes = import.meta.glob<LezerTheme>('../../../packages/lezer-themes/src/themes/*.ts', {
  import: 'theme',
})

function getParserPath(id: string): string {
  return `../../../grammars/${id}/src/index.ts`
}

function getThemePath(id: string): string {
  return `../../../packages/lezer-themes/src/themes/${id}.ts`
}

function setupPlaygroundRouter(host: HostElement): void {
  const getStore = playgroundContext.consume(host)

  onMount(host, () => {
    const links = [...host.querySelectorAll<HTMLAnchorElement>('a[data-pick]')]
    const name = query(host, 'language-name')
    const packageLink = query<HTMLAnchorElement>(host, 'language-package')
    const packageName = query(host, 'language-package-name')
    const version = query(host, 'language-version')
    const meta = query(host, 'language-meta')
    const currentLanguage = query(host, 'current-language')
    const currentTheme = query(host, 'current-theme')
    let language = ''
    let theme = ''
    let pinnedTheme = ''

    const openLanguage = async (id: string): Promise<void> => {
      const [parser, response] = await Promise.all([
        parsers[getParserPath(id)](),
        fetch(`/playground/${id}.json`),
      ])
      if (!response.ok) {
        return
      }
      const data = (await response.json()) as LanguageData
      if (language !== id) {
        return
      }
      getStore()?.open(parser, data.samples)
      name.textContent = data.name
      packageLink.href = data.sourceURL
      packageName.textContent = data.packageName
      version.textContent = `v${data.version}`
      meta.hidden = false
      currentLanguage.textContent = data.name
      document.title = `${data.name} · superlight`
    }

    const openTheme = async (id: string): Promise<void> => {
      const loaded = await themes[getThemePath(id)]()
      if (theme !== id) {
        return
      }
      getStore()?.theme.set(loaded)
      currentTheme.textContent = loaded.displayName
    }

    const markLinks = (scroll: boolean): void => {
      for (const link of links) {
        const isLanguage = link.dataset.pick === 'lang'
        const key = link.dataset.key ?? ''
        const params = new URLSearchParams({ lang: isLanguage ? key : language })
        const themeKey = isLanguage ? pinnedTheme : key
        if (themeKey) {
          params.set('theme', themeKey)
        }
        link.href = `/playground/?${params}`
        if (key === (isLanguage ? language : theme)) {
          link.setAttribute('aria-current', 'page')
          const list = link.closest('ul')
          if (scroll && list) {
            const offset = link.getBoundingClientRect().top - list.getBoundingClientRect().top
            list.scrollTop += offset - list.clientHeight / 2
          }
        } else {
          link.removeAttribute('aria-current')
        }
      }
    }

    const sync = (scroll: boolean): void => {
      const params = new URLSearchParams(location.search)
      const languageParam = params.get('lang') ?? ''
      const themeParam = params.get('theme') ?? ''
      const nextLanguage = Object.hasOwn(parsers, getParserPath(languageParam))
        ? languageParam
        : DEFAULT_LANGUAGE
      pinnedTheme = Object.hasOwn(themes, getThemePath(themeParam)) ? themeParam : ''
      const isDark = (document.documentElement.dataset.theme ?? '') === 'dark'
      const isLight = document.documentElement.dataset.theme === 'light'
      const scheme = isDark || (!isLight && darkQuery.matches) ? 'dark' : 'light'
      const nextTheme = pinnedTheme || DEFAULT_THEMES[scheme]
      if (nextLanguage !== language) {
        language = nextLanguage
        void openLanguage(nextLanguage)
      }
      if (nextTheme !== theme) {
        theme = nextTheme
        void openTheme(nextTheme)
      }
      markLinks(scroll)
      if (languageParam !== nextLanguage || themeParam !== pinnedTheme) {
        const canonical = new URLSearchParams({ lang: nextLanguage })
        if (pinnedTheme) {
          canonical.set('theme', pinnedTheme)
        }
        history.replaceState(null, '', `/playground/?${canonical}`)
      }
    }

    const controller = new AbortController()
    const options = { signal: controller.signal }
    host.addEventListener(
      'click',
      (event) => {
        const link = event.target instanceof Element ? event.target.closest('a') : null
        if (
          !link?.dataset.pick ||
          event.button !== 0 ||
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey
        ) {
          return
        }
        event.preventDefault()
        if (link.dataset.pick === 'theme') {
          history.replaceState(null, '', link.href)
        } else {
          history.pushState(null, '', link.href)
        }
        link.closest<HTMLElement>('[popover]')?.hidePopover()
        sync(false)
      },
      options,
    )
    host.addEventListener(
      'toggle',
      (event) => {
        if (event.newState === 'open') {
          markLinks(true)
        }
      },
      { ...options, capture: true },
    )
    window.addEventListener('popstate', () => sync(true), options)
    darkQuery.addEventListener('change', () => sync(false), options)
    const observer = new MutationObserver(() => sync(false))
    observer.observe(document.documentElement, { attributeFilter: ['data-theme'] })
    sync(true)
    return () => {
      controller.abort()
      observer.disconnect()
    }
  })
}

class PlaygroundRouterElement extends defineCustomElement(setupPlaygroundRouter, defineProps({})) {}

registerCustomElement('lg-playground-router', PlaygroundRouterElement)
