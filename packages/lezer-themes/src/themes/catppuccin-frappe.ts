import type { LezerTheme } from '../types.ts'

import { createCatppuccinTheme } from './_families/catppuccin.ts'

export const theme: LezerTheme = /* @__PURE__ */ createCatppuccinTheme(
  'catppuccin-frappe',
  'Catppuccin Frappé',
  'dark',
  {
    fg: '#c6d0f5',
    bg: '#303446',
    darkerBlue: '#949cbb',
    purple: '#ca9ee6',
    red: '#e78284',
    cyan: '#81c8be',
    green: '#a6d189',
    pink: '#f4b8e4',
    darkOrange: '#ef9f76',
    blue: '#8caaee',
    lightRed: '#ea999c',
    orange: '#e5c890',
    darkBlue: '#a5adce',
  },
)
