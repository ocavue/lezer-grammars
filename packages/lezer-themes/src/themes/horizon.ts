import { createHorizonRules } from '../families/horizon.ts'
import type { LezerTheme } from '../types.ts'

const fg = '#bbbbbb'

export const theme: LezerTheme = {
  name: 'horizon',
  displayName: 'Horizon',
  type: 'dark',
  fg,
  bg: '#1c1e26',
  rules: /* @__PURE__ */ createHorizonRules({
    fg,
    gray: '#bbbbbb4d',
    purple: '#b877dbe6',
    typeOrange: '#fac29ae6',
    attribute: '#f09483e6',
    angleBracket: '#e95678b3',
    string: '#fab795e6',
    cyan: '#25b0bce6',
    variable: '#e95678e6',
    quote: '#fab795b3',
  }),
}
