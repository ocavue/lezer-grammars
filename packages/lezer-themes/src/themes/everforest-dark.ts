import type { LezerTheme } from '../types.ts'

import { createEverforestTheme } from './_families/everforest.ts'

export const theme: LezerTheme = /* @__PURE__ */ createEverforestTheme(
  'everforest-dark',
  'Everforest Dark',
  'dark',
  {
    fg: '#d3c6aa',
    bg: '#2d353b',
    gray: '#859289',
    red: '#e67e80',
    cyan: '#7fbbb3',
    lightGreen: '#83c092',
    orange: '#e69875',
    pink: '#d699b6',
    green: '#a7c080',
    darkOrange: '#dbbc7f',
  },
)
