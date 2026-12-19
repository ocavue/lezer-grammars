import type { LezerTheme } from '../types.ts'

import { createCatppuccinTheme } from './_families/catppuccin.ts'

export const theme: LezerTheme = /* @__PURE__ */ createCatppuccinTheme(
  'catppuccin-mocha',
  'Catppuccin Mocha',
  'dark',
  {
    fg: '#cdd6f4',
    bg: '#1e1e2e',
    darkerBlue: '#9399b2',
    purple: '#cba6f7',
    red: '#f38ba8',
    cyan: '#94e2d5',
    green: '#a6e3a1',
    pink: '#f5c2e7',
    darkOrange: '#fab387',
    blue: '#89b4fa',
    lightRed: '#eba0ac',
    orange: '#f9e2af',
    darkBlue: '#a6adc8',
  },
)
