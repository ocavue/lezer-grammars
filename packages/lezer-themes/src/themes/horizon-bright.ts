import type { LezerTheme } from '../types.ts'

import { createHorizonTheme } from './_families/horizon.ts'

export const theme: LezerTheme = /* @__PURE__ */ createHorizonTheme(
  'horizon-bright',
  'Horizon Bright',
  'light',
  {
    fg: '#333333',
    bg: '#fdf0ed',
    grayAlpha: '#33333380',
    purple: '#8a31b9',
    orange: '#f77d26',
    red: '#dc3318',
    darkRedAlpha: '#da103fb3',
    darkOrange: '#f6661e',
    cyan: '#1d8991',
    darkerRed: '#da103f',
    darkerOrangeAlpha: '#f6661eb3',
  },
)
