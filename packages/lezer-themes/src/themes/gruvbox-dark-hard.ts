import { createGruvboxRules } from '../families/gruvbox.ts'
import type { LezerTheme } from '../types.ts'

export const theme: LezerTheme = {
  name: 'gruvbox-dark-hard',
  displayName: 'Gruvbox Dark Hard',
  type: 'dark',
  fg: '#ebdbb2',
  bg: '#1d2021',
  rules: /* @__PURE__ */ createGruvboxRules({
    gray: '#928374',
    red: '#fb4934',
    orange: '#fe8019',
    aqua: '#8ec07c',
    blue: '#83a598',
    purple: '#d3869b',
    green: '#b8bb26',
    orangeOrange: '#a89984',
    yellow: '#fabd2f',
    darkOrange: '#d65d0e',
    redRed: '#cc241d',
  }),
}
