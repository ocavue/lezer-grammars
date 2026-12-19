import { createGithubPrimerRules } from '../families/github-primer.ts'
import type { LezerTheme } from '../types.ts'

const fg = '#1f2328'

export const theme: LezerTheme = {
  name: 'github-light-default',
  displayName: 'GitHub Light Default',
  type: 'light',
  fg,
  bg: '#ffffff',
  rules: /* @__PURE__ */ createGithubPrimerRules({
    fg,
    gray: '#6e7781',
    red: '#cf222e',
    blue: '#0550ae',
    lightBlue: '#0a3069',
    orange: '#953800',
    purple: '#8250df',
    green: '#116329',
    lightRed: '#82071e',
  }),
}
