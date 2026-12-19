import type { LezerTheme } from '../types.ts'

import { createGruvboxTheme } from './_families/gruvbox.ts'

export const theme: LezerTheme = /* @__PURE__ */ createGruvboxTheme(
  'gruvbox-light-soft',
  'Gruvbox Light Soft',
  'light',
  {
    fg: '#3c3836',
    bg: '#f2e5bc',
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
