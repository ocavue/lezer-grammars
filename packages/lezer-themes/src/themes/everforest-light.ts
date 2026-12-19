import type { LezerTheme } from '../types.ts'

import { createEverforestTheme } from './_families/everforest.ts'

export const theme: LezerTheme = /* @__PURE__ */ createEverforestTheme(
  'everforest-light',
  'Everforest Light',
  'light',
  {
    fg: '#5c6a72',
    bg: '#fdf6e3',
    gray: '#939f91',
    red: '#f85552',
    cyan: '#3a94c5',
    green: '#35a77c',
    lightOrange: '#f57d26',
    pink: '#df69ba',
    darkGreen: '#8da101',
    orange: '#dfa000',
  },
)
