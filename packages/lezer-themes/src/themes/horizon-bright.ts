import { createHorizonRules } from '../families/horizon.ts'
import type { LezerTheme } from '../types.ts'

const fg = '#333333'

export const theme: LezerTheme = {
  name: 'horizon-bright',
  displayName: 'Horizon Bright',
  type: 'light',
  fg,
  bg: '#fdf0ed',
  rules: /* @__PURE__ */ createHorizonRules({
    fg,
    gray: '#33333380',
    purple: '#8a31b9',
    typeOrange: '#f77d26',
    attribute: '#dc3318',
    angleBracket: '#da103fb3',
    string: '#f6661e',
    cyan: '#1d8991',
    variable: '#da103f',
    quote: '#f6661eb3',
  }),
}
