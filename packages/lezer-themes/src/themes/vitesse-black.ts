import type { LezerTheme } from '../types.ts'

import { createVitesseTheme } from './_families/vitesse.ts'

export const theme: LezerTheme = /* @__PURE__ */ createVitesseTheme(
  'vitesse-black',
  'Vitesse Black',
  'dark',
  {
    fg: '#dbd7cacc',
    bg: '#000000',
    lightGrayAlpha: '#758575dd',
    green: '#4d9375',
    red: '#cb7676',
    lightOrange: '#c99076',
    gray: '#444444',
    lightRed: '#c98a7d',
    darkOrange: '#c4704f',
    cyan: '#4c9a91',
    lighterGrayAlpha: '#dedcd590',
    orange: '#bd976a',
    yellow: '#b8a965',
    lightGreen: '#80a665',
    lightCyan: '#5da994',
    lighterCyan: '#5d99a9',
    blue: '#79b8ff',
    lighterGreen: '#85e89d',
    lighterRed: '#fdaeb7',
    lighterOrange: '#ffab70',
  },
)
