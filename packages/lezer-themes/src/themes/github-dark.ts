import { createGithubLegacyRules } from '../families/github-legacy.ts'
import type { LezerTheme } from '../types.ts'

const fg = '#e1e4e8'

export const theme: LezerTheme = {
  name: 'github-dark',
  displayName: 'GitHub Dark',
  type: 'dark',
  fg,
  bg: '#24292e',
  rules: /* @__PURE__ */ createGithubLegacyRules({
    fg,
    gray: '#6a737d',
    red: '#f97583',
    literal: '#79b8ff',
    string: '#9ecbff',
    regexp: '#dbedff',
    orange: '#ffab70',
    purple: '#b392f0',
    green: '#85e89d',
    lightRed: '#fdaeb7',
  }),
}
