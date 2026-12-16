import { THEME_CLASSES, type Theme } from '../styles/theme.ts'

const STORAGE_KEY = 'theme'
const darkQuery = matchMedia('(prefers-color-scheme: dark)')

function effectiveTheme(): 'light' | 'dark' {
  const stored = localStorage.getItem(STORAGE_KEY)
  if (stored === 'light' || stored === 'dark') {
    return stored
  }
  return darkQuery.matches ? 'dark' : 'light'
}

function applyTheme(theme: Theme): void {
  document.documentElement.classList.remove(...Object.values(THEME_CLASSES))
  document.documentElement.classList.add(THEME_CLASSES[theme])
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
