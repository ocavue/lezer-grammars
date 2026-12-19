import { createEverforestRules } from '../families/everforest.ts'
import type { LezerTheme } from '../types.ts'

const fg = '#d3c6aa'

export const theme: LezerTheme = {
  name: 'everforest-dark',
  displayName: 'Everforest Dark',
  type: 'dark',
  fg,
  bg: '#2d353b',
  rules: /* @__PURE__ */ createEverforestRules({
    fg,
    gray: '#859289',
    red: '#e67e80',
    cyan: '#7fbbb3',
    lightGreen: '#83c092',
    orange: '#e69875',
    pink: '#d699b6',
    green: '#a7c080',
    darkOrange: '#dbbc7f',
  }),
}
