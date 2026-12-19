import { createCatppuccinRules } from '../families/catppuccin.ts'
import type { LezerTheme } from '../types.ts'

const fg = '#c6d0f5'

export const theme: LezerTheme = {
  name: 'catppuccin-frappe',
  displayName: 'Catppuccin Frappé',
  type: 'dark',
  fg,
  bg: '#303446',
  rules: /* @__PURE__ */ createCatppuccinRules({
    fg,
    overlay2: '#949cbb',
    mauve: '#ca9ee6',
    red: '#e78284',
    teal: '#81c8be',
    green: '#a6d189',
    pink: '#f4b8e4',
    peach: '#ef9f76',
    blue: '#8caaee',
    yellow: '#e5c890',
    subtext0: '#a5adce',
  }),
}
