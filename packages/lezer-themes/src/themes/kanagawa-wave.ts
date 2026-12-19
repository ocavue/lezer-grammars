import type { LezerTheme } from '../types.ts'

import { createKanagawaTheme } from './_families/kanagawa.ts'

export const theme: LezerTheme = /* @__PURE__ */ createKanagawaTheme(
  'kanagawa-wave',
  'Kanagawa Wave',
  'dark',
  {
    fg: '#dcd7ba',
    bg: '#1f1f28',
    gray: '#727169',
    purple: '#957fb8',
    orange: '#ffa066',
    yellow: '#e6c384',
    lightestOrange: '#ff5d62',
    blue: '#9cabca',
    green: '#98bb6c',
    lightOrange: '#c0a36e',
    lightBlue: '#7fb4ca',
    pink: '#d27e99',
    darkBlue: '#7e9cd8',
    cyan: '#7aa89f',
    red: '#e46876',
    lightGreen: '#76946a',
    lighterRed: '#c34043',
    lighterOrange: '#dca561',
    lightRed: '#e82424',
  },
)
