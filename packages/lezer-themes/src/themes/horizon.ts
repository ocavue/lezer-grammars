import type { LezerTheme } from '../types.ts'

import { createHorizonTheme } from './_families/horizon.ts'

export const theme: LezerTheme = /* @__PURE__ */ createHorizonTheme('horizon', 'Horizon', 'dark', {
  fg: '#bbbbbb',
  bg: '#1c1e26',
  grayAlpha: '#bbbbbb4d',
  purple: '#b877dbe6',
  orange: '#fac29ae6',
  lighterRed: '#f09483e6',
  lightRedAlpha: '#e95678b3',
  darkOrange: '#fab795e6',
  cyan: '#25b0bce6',
  red: '#e95678e6',
  darkerOrangeAlpha: '#fab795b3',
})
