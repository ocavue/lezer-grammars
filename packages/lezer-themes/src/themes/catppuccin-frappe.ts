import type { LezerTheme } from '../types.ts'

import { createCatppuccinTheme } from './_families/catppuccin.ts'

export const theme: LezerTheme = /* @__PURE__ */ createCatppuccinTheme(
  'catppuccin-frappe',
  'Catppuccin Frappé',
  'dark',
  {
    fg: '#c6d0f5',
    bg: '#303446',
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
  },
)
