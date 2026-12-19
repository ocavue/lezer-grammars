import type { LezerTheme } from '../types.ts'

import { createRosePineTheme } from './_families/rose-pine.ts'

export const theme: LezerTheme = /* @__PURE__ */ createRosePineTheme(
  'rose-pine',
  'Rosé Pine',
  'dark',
  {
    fg: '#e0def4',
    bg: '#191724',
    lightGray: '#6e6a86',
    blue: '#31748f',
    red: '#ebbcba',
    gray: '#908caa',
    orange: '#f6c177',
    purple: '#c4a7e7',
    cyan: '#9ccfd8',
    pink: '#eb6f92',
  },
)
