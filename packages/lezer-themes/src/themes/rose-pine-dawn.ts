import type { LezerTheme } from '../types.ts'

import { createRosePineTheme } from './_families/rose-pine.ts'

export const theme: LezerTheme = /* @__PURE__ */ createRosePineTheme(
  'rose-pine-dawn',
  'Rosé Pine Dawn',
  'light',
  {
    fg: '#575279',
    bg: '#faf4ed',
    muted: '#9893a5',
    pine: '#286983',
    rose: '#d7827e',
    subtle: '#797593',
    gold: '#ea9d34',
    iris: '#907aa9',
    foam: '#56949f',
    love: '#b4637a',
  },
)
