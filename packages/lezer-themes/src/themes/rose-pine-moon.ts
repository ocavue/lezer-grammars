import { createRosePineRules } from '../families/rose-pine.ts'
import type { LezerTheme } from '../types.ts'

const fg = '#e0def4'

export const theme: LezerTheme = {
  name: 'rose-pine-moon',
  displayName: 'Rosé Pine Moon',
  type: 'dark',
  fg,
  bg: '#232136',
  rules: /* @__PURE__ */ createRosePineRules({
    fg,
    muted: '#6e6a86',
    pine: '#3e8fb0',
    rose: '#ea9a97',
    subtle: '#908caa',
    gold: '#f6c177',
    iris: '#c4a7e7',
    foam: '#9ccfd8',
    love: '#eb6f92',
  }),
}
