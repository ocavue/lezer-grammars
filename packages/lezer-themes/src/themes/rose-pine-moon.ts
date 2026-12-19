import type { LezerTheme } from '../types.ts'

import { createRosePineTheme } from './_families/rose-pine.ts'

export const theme: LezerTheme = /* @__PURE__ */ createRosePineTheme(
  'rose-pine-moon',
  'Rosé Pine Moon',
  'dark',
  {
    fg: '#e0def4',
    bg: '#232136',
    muted: '#6e6a86',
    pine: '#3e8fb0',
    rose: '#ea9a97',
    subtle: '#908caa',
    gold: '#f6c177',
    iris: '#c4a7e7',
    foam: '#9ccfd8',
    love: '#eb6f92',
  },
)
