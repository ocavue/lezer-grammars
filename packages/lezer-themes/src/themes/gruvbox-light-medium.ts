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
    aqua: '#427b58',
    blue: '#076678',
    purple: '#8f3f71',
    green: '#79740e',
    orange2: '#7c6f64',
    yellow: '#b57614',
    darkOrange: '#d65d0e',
    red2: '#cc241d',
  },
)
