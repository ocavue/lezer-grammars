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
    cyan: '#39adb5',
    purple: '#9c3eda',
    orange: '#f76d47',
    green: '#91b859',
    pink: '#ff5370',
    red: '#e53935',
    blue: '#6182b8',
    yellow: '#e2931d',
  }),
}
