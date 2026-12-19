import { createGithubPrimerRules } from '../families/github-primer.ts'
import type { LezerTheme } from '../types.ts'

const fg = '#f0f3f6'

export const theme: LezerTheme = {
  name: 'github-dark-high-contrast',
  displayName: 'GitHub Dark High Contrast',
  type: 'dark',
  fg,
  bg: '#0a0c10',
  rules: /* @__PURE__ */ createGithubPrimerRules({
    fg,
    gray: '#bdc4cc',
    red: '#ff9492',
    blue: '#91cbff',
    lightBlue: '#addcff',
    orange: '#ffb757',
    purple: '#dbb7ff',
    green: '#72f088',
    lightRed: '#ffb1af',
  }),
}
