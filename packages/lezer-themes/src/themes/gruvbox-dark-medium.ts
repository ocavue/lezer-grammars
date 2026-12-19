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
    lightGreen: '#8ec07c',
    green: '#83a598',
    pink: '#d3869b',
    yellow: '#b8bb26',
    lighterOrange: '#a89984',
    lightOrange: '#fabd2f',
    darkGreen: '#689d6a',
    darkOrange: '#d65d0e',
    darkRed: '#cc241d',
  },
)
