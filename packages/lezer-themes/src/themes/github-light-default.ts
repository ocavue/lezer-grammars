import type { LezerTheme } from '../types.ts'

import { createGithubPrimerTheme } from './_families/github-primer.ts'

export const theme: LezerTheme = /* @__PURE__ */ createGithubPrimerTheme(
  'github-light-default',
  'GitHub Light Default',
  'light',
  {
    fg: '#1f2328',
    bg: '#ffffff',
    gray: '#6e7781',
    red: '#cf222e',
    blue: '#0550ae',
    lightBlue: '#0a3069',
    orange: '#953800',
    purple: '#8250df',
    green: '#116329',
    lightRed: '#82071e',
  },
)
