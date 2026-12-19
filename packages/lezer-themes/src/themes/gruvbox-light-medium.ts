import { createGruvboxRules } from '../families/gruvbox.ts'
import type { LezerTheme } from '../types.ts'

export const theme: LezerTheme = {
  name: 'gruvbox-light-medium',
  displayName: 'Gruvbox Light Medium',
  type: 'light',
  fg: '#3c3836',
  bg: '#fbf1c7',
  rules: /* @__PURE__ */ createGruvboxRules({
    gray: '#928374',
    red: '#9d0006',
    orange: '#af3a03',
    aqua: '#427b58',
    blue: '#076678',
    purple: '#8f3f71',
    green: '#79740e',
    orangeOrange: '#7c6f64',
    yellow: '#b57614',
    darkOrange: '#d65d0e',
    redRed: '#cc241d',
  }),
}
