import type { LezerTheme } from '../types.ts'

import { createAyuTheme } from './_families/ayu.ts'

export const theme: LezerTheme = /* @__PURE__ */ createAyuTheme('ayu-dark', 'Ayu Dark', 'dark', {
  fg: '#bfbdb6',
  bg: '#0d1017',
  gray: '#5a6673',
  orange: '#ff8f40',
  lighterOrange: '#f29668',
  blue: '#39bae6',
  purple: '#d2a6ff',
  lightGrayAlpha: '#bfbdb6b3',
  lightBlueAlpha: '#39bae680',
  green: '#aad94c',
  cyan: '#95e6cb',
  lightOrange: '#ffb454',
  red: '#f07178',
  lighterBlue: '#59c2ff',
  lightestOrange: '#e6c08a',
  darkGreen: '#70bf56',
  darkRed: '#f26d78',
  lightestBlue: '#73b8ff',
  darkerRed: '#d95757',
})
