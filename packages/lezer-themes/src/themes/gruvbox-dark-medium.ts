import type { LezerTheme } from '../types.ts'

import { createGruvboxTheme } from './_families/gruvbox.ts'

export const theme: LezerTheme = /* @__PURE__ */ createGruvboxTheme(
  'gruvbox-dark-medium',
  'Gruvbox Dark Medium',
  'dark',
  {
    fg: '#ebdbb2',
    bg: '#282828',
    gray: '#928374',
    red: '#fb4934',
    orange: '#fe8019',
    aqua: '#8ec07c',
    blue: '#83a598',
    purple: '#d3869b',
    green: '#b8bb26',
    orange2: '#a89984',
    yellow: '#fabd2f',
    darkOrange: '#d65d0e',
    red2: '#cc241d',
  },
)
