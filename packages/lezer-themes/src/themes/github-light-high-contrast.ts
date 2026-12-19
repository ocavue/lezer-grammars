import { createGithubPrimerRules } from '../families/github-primer.ts'
import type { LezerTheme } from '../types.ts'

const fg = '#0e1116'

export const theme: LezerTheme = {
  name: 'github-light-high-contrast',
  displayName: 'GitHub Light High Contrast',
  type: 'light',
  fg,
  bg: '#ffffff',
  rules: /* @__PURE__ */ createGithubPrimerRules({
    fg,
    gray: '#66707b',
    red: '#a0111f',
    blue: '#023b95',
    lightBlue: '#032563',
    orange: '#702c00',
    purple: '#622cbc',
    green: '#024c1a',
    lightRed: '#6e011a',
  }),
}
