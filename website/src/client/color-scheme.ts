export type ColorScheme = 'light' | 'dark'

export const darkQuery = matchMedia('(prefers-color-scheme: dark)')

export function getSystemScheme(): ColorScheme {
  return darkQuery.matches ? 'dark' : 'light'
}

export function getColorScheme(): ColorScheme {
  const override = document.documentElement.dataset.theme
  return override === 'light' || override === 'dark' ? override : getSystemScheme()
}
