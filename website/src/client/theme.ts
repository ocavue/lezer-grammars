import { THEME_CLASSES, type Theme } from '../styles/theme.ts'

const STORAGE_KEY = 'theme'
const darkQuery = matchMedia('(prefers-color-scheme: dark)')

function currentTheme(): Theme {
  const stored = localStorage.getItem(STORAGE_KEY)
  return stored === 'light' || stored === 'dark' ? stored : 'system'
}

function effectiveTheme(): 'light' | 'dark' {
  const theme = currentTheme()
  if (theme !== 'system') {
    return theme
  }
  return darkQuery.matches ? 'dark' : 'light'
}

function applyTheme(theme: Theme): void {
  const root = document.documentElement
  for (const className of Object.values(THEME_CLASSES)) {
    root.classList.remove(className)
  }
  root.classList.add(THEME_CLASSES[theme])
}

function updateButtons(): void {
  const effective = effectiveTheme()
  const next = effective === 'dark' ? 'light' : 'dark'
  for (const button of document.querySelectorAll<HTMLButtonElement>('[data-theme-toggle]')) {
    button.setAttribute('aria-label', `Switch to ${next} theme`)
    for (const icon of button.querySelectorAll<HTMLElement>('[data-theme-icon]')) {
      icon.hidden = icon.dataset.themeIcon !== effective
    }
  }
}

export function setupThemeToggle(): void {
  updateButtons()
  darkQuery.addEventListener('change', updateButtons)
  for (const button of document.querySelectorAll<HTMLButtonElement>('[data-theme-toggle]')) {
    button.addEventListener('click', () => {
      const next = effectiveTheme() === 'dark' ? 'light' : 'dark'
      const system = darkQuery.matches ? 'dark' : 'light'
      if (next === system) {
        localStorage.removeItem(STORAGE_KEY)
        applyTheme('system')
      } else {
        localStorage.setItem(STORAGE_KEY, next)
        applyTheme(next)
      }
      updateButtons()
    })
  }
}
