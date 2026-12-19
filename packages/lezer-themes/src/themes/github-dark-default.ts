import { createGithubPrimerRules } from '../families/github-primer.ts'
import type { LezerTheme } from '../types.ts'

const fg = '#e6edf3'

export const theme: LezerTheme = {
  name: 'github-dark-default',
  displayName: 'GitHub Dark Default',
  type: 'dark',
  fg,
  bg: '#0d1117',
  rules: /* @__PURE__ */ createGithubPrimerRules({
    fg,
    gray: '#8b949e',
    red: '#ff7b72',
    blue: '#79c0ff',
    lightBlue: '#a5d6ff',
    orange: '#ffa657',
    purple: '#d2a8ff',
    green: '#7ee787',
    lightRed: '#ffa198',
  }),
}
