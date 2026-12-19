import type { LezerTheme } from '../types.ts'

import { createCatppuccinTheme } from './_families/catppuccin.ts'

export const theme: LezerTheme = /* @__PURE__ */ createCatppuccinTheme(
  'catppuccin-macchiato',
  'Catppuccin Macchiato',
  'dark',
  {
    fg: '#cad3f5',
    bg: '#24273a',
    darkerBlue: '#939ab7',
    purple: '#c6a0f6',
    red: '#ed8796',
    cyan: '#8bd5ca',
    green: '#a6da95',
    pink: '#f5bde6',
    darkOrange: '#f5a97f',
    blue: '#8aadf4',
    lightRed: '#ee99a0',
    orange: '#eed49f',
    darkBlue: '#a5adcb',
  },
)
