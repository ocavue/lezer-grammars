import type { LezerTheme } from '../types.ts'

import { createCatppuccinTheme } from './_families/catppuccin.ts'

export const theme: LezerTheme = /* @__PURE__ */ createCatppuccinTheme(
  'catppuccin-macchiato',
  'Catppuccin Macchiato',
  'dark',
  {
    fg: '#cad3f5',
    bg: '#24273a',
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
  },
)
