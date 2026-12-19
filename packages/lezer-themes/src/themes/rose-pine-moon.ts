import type { LezerTheme } from '../types.ts'

import { createRosePineTheme } from './_families/rose-pine.ts'

export const theme: LezerTheme = /* @__PURE__ */ createRosePineTheme(
  'rose-pine-moon',
  'Rosé Pine Moon',
  'dark',
  {
    fg: '#e0def4',
    bg: '#232136',
    lightGray: '#6e6a86',
    blue: '#3e8fb0',
    red: '#ea9a97',
    gray: '#908caa',
    orange: '#f6c177',
    purple: '#c4a7e7',
    cyan: '#9ccfd8',
    pink: '#eb6f92',
  },
)
