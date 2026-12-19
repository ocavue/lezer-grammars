import { createGithubPrimerRules } from '../families/github-primer.ts'
import type { LezerTheme } from '../types.ts'

const fg = '#adbac7'

export const theme: LezerTheme = {
  name: 'github-dark-dimmed',
  displayName: 'GitHub Dark Dimmed',
  type: 'dark',
  fg,
  bg: '#22272e',
  rules: /* @__PURE__ */ createGithubPrimerRules({
    fg,
    gray: '#768390',
    red: '#f47067',
    blue: '#6cb6ff',
    lightBlue: '#96d0ff',
    orange: '#f69d50',
    purple: '#dcbdfb',
    green: '#8ddb8c',
    lightRed: '#ff938a',
  }),
}
