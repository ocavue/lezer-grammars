import { createRosePineRules } from '../families/rose-pine.ts'
import type { LezerTheme } from '../types.ts'

const fg = '#575279'

export const theme: LezerTheme = {
  name: 'rose-pine-dawn',
  displayName: 'Rosé Pine Dawn',
  type: 'light',
  fg,
  bg: '#faf4ed',
  rules: /* @__PURE__ */ createRosePineRules({
    fg,
    muted: '#9893a5',
    pine: '#286983',
    rose: '#d7827e',
    subtle: '#797593',
    gold: '#ea9d34',
    iris: '#907aa9',
    foam: '#56949f',
    love: '#b4637a',
  }),
}
