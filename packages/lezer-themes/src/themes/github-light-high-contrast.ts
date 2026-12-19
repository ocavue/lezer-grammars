import type { LezerTheme } from '../types.ts'

import { createGithubPrimerTheme } from './_families/github-primer.ts'

export const theme: LezerTheme = /* @__PURE__ */ createGithubPrimerTheme(
  'github-light-high-contrast',
  'GitHub Light High Contrast',
  'light',
  {
    fg: '#0e1116',
    bg: '#ffffff',
    gray: '#66707b',
    red: '#a0111f',
    blue: '#023b95',
    lightBlue: '#032563',
    orange: '#702c00',
    purple: '#622cbc',
    green: '#024c1a',
    lightRed: '#6e011a',
  },
)
