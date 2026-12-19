import { createRosePineRules } from '../families/rose-pine.ts'
import type { LezerTheme } from '../types.ts'

const fg = '#e0def4'

export const theme: LezerTheme = {
  name: 'rose-pine',
  displayName: 'Rosé Pine',
  type: 'dark',
  fg,
  bg: '#191724',
  rules: /* @__PURE__ */ createRosePineRules({
    fg,
    muted: '#6e6a86',
    pine: '#31748f',
    rose: '#ebbcba',
    subtle: '#908caa',
    gold: '#f6c177',
    iris: '#c4a7e7',
    foam: '#9ccfd8',
    love: '#eb6f92',
  }),
}
