import type { LezerTheme } from '../types.ts'

import { createGithubPrimerTheme } from './_families/github-primer.ts'

export const theme: LezerTheme = /* @__PURE__ */ createGithubPrimerTheme(
  'github-dark-default',
  'GitHub Dark Default',
  'dark',
  {
    fg: '#e6edf3',
    bg: '#0d1117',
    gray: '#8b949e',
    red: '#ff7b72',
    blue: '#79c0ff',
    lightBlue: '#a5d6ff',
    orange: '#ffa657',
    purple: '#d2a8ff',
    green: '#7ee787',
    lightRed: '#ffa198',
  },
)
