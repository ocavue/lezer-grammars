import { createAyuRules } from '../families/ayu.ts'
import type { LezerTheme } from '../types.ts'

const fg = '#bfbdb6'

export const theme: LezerTheme = {
  name: 'ayu-dark',
  displayName: 'Ayu Dark',
  type: 'dark',
  fg,
  bg: '#0d1017',
  rules: /* @__PURE__ */ createAyuRules({
    fg,
    gray: '#5a6673',
    keyword: '#ff8f40',
    operator: '#f29668',
    blue: '#39bae6',
    purple: '#d2a6ff',
    lightGray: '#bfbdb6b3',
    angleBracket: '#39bae680',
    green: '#aad94c',
    cyan: '#95e6cb',
    func: '#ffb454',
    builtin: '#f07178',
    typeBlue: '#59c2ff',
    annotation: '#e6c08a',
    inserted: '#70bf56',
    deleted: '#f26d78',
    changed: '#73b8ff',
    invalid: '#d95757',
  }),
}
