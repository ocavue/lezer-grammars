import {
  defineCustomElement,
  defineProps,
  registerCustomElement,
  type HostElement,
} from '@aria-ui/core'

import { getColorScheme, getSystemScheme } from './color-scheme.ts'

function toggleTheme(): void {
  const root = document.documentElement
  const next = getColorScheme() === 'dark' ? 'light' : 'dark'
  if (next === getSystemScheme()) {
    delete root.dataset.theme
    localStorage.removeItem('theme')
  } else {
    root.dataset.theme = next
    localStorage.setItem('theme', next)
  }
}

function setupThemeToggle(host: HostElement): void {
  host.addEventListener('click', () => {
    const rect = (host.firstElementChild ?? host).getBoundingClientRect()
    const { style } = document.documentElement
    style.setProperty('--reveal-x', `${rect.left + rect.width / 2}px`)
    style.setProperty('--reveal-y', `${rect.top + rect.height / 2}px`)
    if (document.startViewTransition) {
      document.startViewTransition(toggleTheme)
    } else {
      toggleTheme()
    }
  })
}

class ThemeToggleElement extends defineCustomElement(setupThemeToggle, defineProps({})) {}

registerCustomElement('lg-theme-toggle', ThemeToggleElement)
