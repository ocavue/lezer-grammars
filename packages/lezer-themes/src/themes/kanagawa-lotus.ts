import type { LezerTheme } from '../types.ts'

import { createKanagawaTheme } from './_families/kanagawa.ts'

export const theme: LezerTheme = /* @__PURE__ */ createKanagawaTheme(
  'kanagawa-lotus',
  'Kanagawa Lotus',
  'light',
  {
    fg: '#545464',
    bg: '#f2ecbc',
    gray: '#716e61',
    purple: '#624c83',
    orange: '#cc6d00',
    yellow: '#77713f',
    lightestOrange: '#d9a594',
    blue: '#4e8ca2',
    green: '#6f894e',
    lightOrange: '#836f4a',
    lightBlue: '#6693bf',
    pink: '#b35b79',
    darkBlue: '#4d699b',
    cyan: '#597b75',
    red: '#c84053',
    lightGreen: '#6e915f',
    lighterRed: '#d7474b',
    lighterOrange: '#de9800',
    lightRed: '#e82424',
  },
)
