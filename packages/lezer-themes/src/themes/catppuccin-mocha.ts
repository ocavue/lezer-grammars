import { createCatppuccinRules } from '../families/catppuccin.ts'
import type { LezerTheme } from '../types.ts'

const fg = '#cdd6f4'

export const theme: LezerTheme = {
  name: 'catppuccin-mocha',
  displayName: 'Catppuccin Mocha',
  type: 'dark',
  fg,
  bg: '#1e1e2e',
  rules: /* @__PURE__ */ createCatppuccinRules({
    fg,
    overlay2: '#9399b2',
    mauve: '#cba6f7',
    red: '#f38ba8',
    teal: '#94e2d5',
    green: '#a6e3a1',
    pink: '#f5c2e7',
    peach: '#fab387',
    blue: '#89b4fa',
    yellow: '#f9e2af',
    subtext0: '#a6adc8',
  }),
}
