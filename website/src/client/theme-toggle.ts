import {
  defineCustomElement,
  defineProps,
  registerCustomElement,
  type HostElement,
} from '@aria-ui/core'

const darkQuery = matchMedia('(prefers-color-scheme: dark)')

function toggleTheme(): void {
  const root = document.documentElement
  const system = darkQuery.matches ? 'dark' : 'light'
  const next = (root.dataset.theme ?? system) === 'dark' ? 'light' : 'dark'
  if (next === system) {
    delete root.dataset.theme
    localStorage.removeItem('theme')
  } else {
    root.dataset.theme = next
    localStorage.setItem('theme', next)
  }
}

function setupThemeToggle(host: HostElement): void {
  host.addEventListener('click', toggleTheme)
}

class ThemeToggleElement extends defineCustomElement(setupThemeToggle, defineProps({})) {}

registerCustomElement('lg-theme-toggle', ThemeToggleElement)
