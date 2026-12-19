import type { LezerTheme } from '../types.ts'

import { createGruvboxTheme } from './_families/gruvbox.ts'

export const theme: LezerTheme = /* @__PURE__ */ createGruvboxTheme(
  'gruvbox-light-medium',
  'Gruvbox Light Medium',
  'light',
  {
    fg: '#3c3836',
    bg: '#fbf1c7',
    gray: '#928374',
    red: '#9d0006',
    orange: '#af3a03',
    lightGreen: '#427b58',
    green: '#076678',
    pink: '#8f3f71',
    yellow: '#79740e',
    lighterOrange: '#7c6f64',
    lightOrange: '#b57614',
    darkGreen: '#689d6a',
    darkOrange: '#d65d0e',
    darkRed: '#cc241d',
  },
)
