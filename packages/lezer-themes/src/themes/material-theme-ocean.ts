import { createMaterialThemeRules } from '../families/material-theme.ts'
import type { LezerTheme } from '../types.ts'

const fg = '#babed8'

export const theme: LezerTheme = {
  name: 'material-theme-ocean',
  displayName: 'Material Theme Ocean',
  type: 'dark',
  fg,
  bg: '#0f111a',
  rules: /* @__PURE__ */ createMaterialThemeRules({
    fg,
    gray: '#464b5d',
    blue: '#89ddff',
    purple: '#c792ea',
    number: '#f78c6c',
    green: '#c3e88d',
    bool: '#ff9cac',
    tag: '#f07178',
    darkBlue: '#82aaff',
    orange: '#ffcb6b',
  }),
}
