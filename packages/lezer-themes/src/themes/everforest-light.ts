import { createEverforestRules } from '../families/everforest.ts'
import type { LezerTheme } from '../types.ts'

const fg = '#5c6a72'

export const theme: LezerTheme = {
  name: 'everforest-light',
  displayName: 'Everforest Light',
  type: 'light',
  fg,
  bg: '#fdf6e3',
  rules: /* @__PURE__ */ createEverforestRules({
    fg,
    gray: '#939f91',
    red: '#f85552',
    blue: '#3a94c5',
    aqua: '#35a77c',
    orange: '#f57d26',
    purple: '#df69ba',
    green: '#8da101',
    yellow: '#dfa000',
  }),
}
