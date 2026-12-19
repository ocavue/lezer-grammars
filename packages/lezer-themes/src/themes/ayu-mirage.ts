import type { LezerTheme } from '../types.ts'

import { createAyuTheme } from './_families/ayu.ts'

export const theme: LezerTheme = /* @__PURE__ */ createAyuTheme(
  'ayu-mirage',
  'Ayu Mirage',
  'dark',
  {
    fg: '#cccac2',
    bg: '#1f2430',
    gray: '#6e7c8f',
    orange: '#ffa659',
    lighterOrange: '#f29e74',
    blue: '#5ccfe6',
    purple: '#dfbfff',
    lightGrayAlpha: '#cccac2b3',
    lightBlueAlpha: '#5ccfe680',
    green: '#d5ff80',
    cyan: '#95e6cb',
    lightOrange: '#ffcd66',
    red: '#f28779',
    lighterBlue: '#73d0ff',
    lightestOrange: '#d9be98',
    darkGreen: '#87d96c',
    darkRed: '#f27983',
    lightestBlue: '#80bfff',
    darkerRed: '#ff6666',
  },
)
