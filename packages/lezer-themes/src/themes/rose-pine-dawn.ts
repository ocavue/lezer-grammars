import type { LezerTheme } from '../types.ts'

import { createRosePineTheme } from './_families/rose-pine.ts'

export const theme: LezerTheme = /* @__PURE__ */ createRosePineTheme(
  'rose-pine-dawn',
  'Rosé Pine Dawn',
  'light',
  {
    fg: '#575279',
    bg: '#faf4ed',
    lightGray: '#9893a5',
    blue: '#286983',
    red: '#d7827e',
    gray: '#797593',
    orange: '#ea9d34',
    purple: '#907aa9',
    cyan: '#56949f',
    pink: '#b4637a',
  },
)
