import { createCatppuccinRules } from '../families/catppuccin.ts'
import type { LezerTheme } from '../types.ts'

const fg = '#cad3f5'

export const theme: LezerTheme = {
  name: 'catppuccin-macchiato',
  displayName: 'Catppuccin Macchiato',
  type: 'dark',
  fg,
  bg: '#24273a',
  rules: /* @__PURE__ */ createCatppuccinRules({
    fg,
    overlay2: '#939ab7',
    mauve: '#c6a0f6',
    red: '#ed8796',
    teal: '#8bd5ca',
    green: '#a6da95',
    pink: '#f5bde6',
    peach: '#f5a97f',
    blue: '#8aadf4',
    yellow: '#eed49f',
    subtext0: '#a5adcb',
  }),
}
