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

async function revealTheme(host: HostElement): Promise<void> {
  const root = document.documentElement
  const style = getComputedStyle(root)
  const duration = Number.parseFloat(style.getPropertyValue('--reveal-in'))
  if (!duration) {
    toggleTheme()
    return
  }
  const rect = (host.firstElementChild ?? host).getBoundingClientRect()
  const x = rect.left + rect.width / 2
  const y = rect.top + rect.height / 2
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
  await document.startViewTransition(toggleTheme).ready
  root.animate(
    {
      clipPath: [
        `circle(${rect.width / 2}px at ${x}px ${y}px)`,
        `circle(${radius}px at ${x}px ${y}px)`,
      ],
    },
    {
      duration,
      easing: style.getPropertyValue('--reveal-ease'),
      pseudoElement: '::view-transition-new(root)',
    },
  )
}

function setupThemeToggle(host: HostElement): void {
  host.addEventListener('click', () => void revealTheme(host))
}

class ThemeToggleElement extends defineCustomElement(setupThemeToggle, defineProps({})) {}

registerCustomElement('lg-theme-toggle', ThemeToggleElement)
