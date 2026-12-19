import { createMaterialThemeRules } from '../families/material-theme.ts'
import type { LezerTheme } from '../types.ts'

const fg = '#babed8'

export const theme: LezerTheme = {
  name: 'material-theme-palenight',
  displayName: 'Material Theme Palenight',
  type: 'dark',
  fg,
  bg: '#292d3e',
  rules: /* @__PURE__ */ createMaterialThemeRules({
    fg,
    gray: '#676e95',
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
