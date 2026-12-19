import type { LezerTheme } from '../types.ts'

import { createRosePineTheme } from './_families/rose-pine.ts'

export const theme: LezerTheme = /* @__PURE__ */ createRosePineTheme(
  'rose-pine',
  'Rosé Pine',
  'dark',
  {
    fg: '#e0def4',
    bg: '#191724',
    muted: '#6e6a86',
    pine: '#31748f',
    rose: '#ebbcba',
    subtle: '#908caa',
    gold: '#f6c177',
    iris: '#c4a7e7',
    foam: '#9ccfd8',
    love: '#eb6f92',
  },
)
