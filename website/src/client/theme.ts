const darkQuery = matchMedia('(prefers-color-scheme: dark)')

function toggleTheme(): void {
  const root = document.documentElement
  const current = root.dataset.theme ?? (darkQuery.matches ? 'dark' : 'light')
  const next = current === 'dark' ? 'light' : 'dark'
  if (next === (darkQuery.matches ? 'dark' : 'light')) {
    delete root.dataset.theme
    localStorage.removeItem('theme')
  } else {
    root.dataset.theme = next
    localStorage.setItem('theme', next)
  }
}

export function setupThemeToggle(): void {
  for (const button of document.querySelectorAll('[data-theme-toggle]')) {
    button.addEventListener('click', toggleTheme)
  }
}
