import type { LezerTheme } from '../types.ts'

import { createAyuTheme } from './_families/ayu.ts'

export const theme: LezerTheme = /* @__PURE__ */ createAyuTheme('ayu-light', 'Ayu Light', 'light', {
  fg: '#5c6166',
  bg: '#f8f9fa',
  gray: '#adaeb1',
  orange: '#fa8532',
  lighterOrange: '#f2a191',
  blue: '#55b4d4',
  purple: '#a37acc',
  lightGrayAlpha: '#5c6166b3',
  lightBlueAlpha: '#55b4d480',
  green: '#86b300',
  cyan: '#4cbf99',
  lightOrange: '#eba400',
  red: '#f07171',
  lighterBlue: '#22a4e6',
  lightestOrange: '#e59645',
  darkGreen: '#6cbf43',
  darkRed: '#ff7383',
  lightestBlue: '#478acc',
  darkerRed: '#e65050',
})
