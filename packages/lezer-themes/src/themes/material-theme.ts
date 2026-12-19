import { createMaterialThemeRules } from '../families/material-theme.ts'
import type { LezerTheme } from '../types.ts'

const fg = '#eeffff'

export const theme: LezerTheme = {
  name: 'material-theme',
  displayName: 'Material Theme',
  type: 'dark',
  fg,
  bg: '#263238',
  rules: /* @__PURE__ */ createMaterialThemeRules({
    fg,
    gray: '#546e7a',
    cyan: '#89ddff',
    purple: '#c792ea',
    orange: '#f78c6c',
    green: '#c3e88d',
    pink: '#ff9cac',
    red: '#f07178',
    blue: '#82aaff',
    yellow: '#ffcb6b',
  }),
}
