import { createMaterialThemeRules } from '../families/material-theme.ts'
import type { LezerTheme } from '../types.ts'

const fg = '#90a4ae'

export const theme: LezerTheme = {
  name: 'material-theme-lighter',
  displayName: 'Material Theme Lighter',
  type: 'light',
  fg,
  bg: '#fafafa',
  rules: /* @__PURE__ */ createMaterialThemeRules({
    fg,
    gray: '#90a4ae',
    blue: '#39adb5',
    purple: '#9c3eda',
    number: '#f76d47',
    green: '#91b859',
    bool: '#ff5370',
    tag: '#e53935',
    darkBlue: '#6182b8',
    orange: '#e2931d',
  }),
}
