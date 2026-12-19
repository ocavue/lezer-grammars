import type { LezerTheme } from '../types.ts'

import { createGithubPrimerTheme } from './_families/github-primer.ts'

export const theme: LezerTheme = /* @__PURE__ */ createGithubPrimerTheme(
  'github-dark-high-contrast',
  'GitHub Dark High Contrast',
  'dark',
  {
    fg: '#f0f3f6',
    bg: '#0a0c10',
    gray: '#bdc4cc',
    red: '#ff9492',
    blue: '#91cbff',
    lightBlue: '#addcff',
    orange: '#ffb757',
    purple: '#dbb7ff',
    green: '#72f088',
    lightRed: '#ffb1af',
  },
)
