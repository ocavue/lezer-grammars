import { createMaterialThemeRules } from '../families/material-theme.ts'
import type { LezerTheme } from '../types.ts'

const fg = '#eeffff'

export const theme: LezerTheme = {
  name: 'material-theme-darker',
  displayName: 'Material Theme Darker',
  type: 'dark',
  fg,
  bg: '#212121',
  rules: /* @__PURE__ */ createMaterialThemeRules({
    fg,
    gray: '#545454',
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
