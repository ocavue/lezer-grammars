import { createGithubLegacyRules } from '../families/github-legacy.ts'
import type { LezerTheme } from '../types.ts'

const fg = '#24292e'

export const theme: LezerTheme = {
  name: 'github-light',
  displayName: 'GitHub Light',
  type: 'light',
  fg,
  bg: '#ffffff',
  rules: /* @__PURE__ */ createGithubLegacyRules({
    fg,
    gray: '#6a737d',
    red: '#d73a49',
    literal: '#005cc5',
    string: '#032f62',
    regexp: '#032f62',
    orange: '#e36209',
    purple: '#6f42c1',
    green: '#22863a',
    lightRed: '#b31d28',
  }),
}
