import { createAyuRules } from '../families/ayu.ts'
import type { LezerTheme } from '../types.ts'

const fg = '#cccac2'

export const theme: LezerTheme = {
  name: 'ayu-mirage',
  displayName: 'Ayu Mirage',
  type: 'dark',
  fg,
  bg: '#1f2430',
  rules: /* @__PURE__ */ createAyuRules({
    fg,
    gray: '#6e7c8f',
    keyword: '#ffa659',
    operator: '#f29e74',
    tag: '#5ccfe6',
    purple: '#dfbfff',
    lightGray: '#cccac2b3',
    angleBracket: '#5ccfe680',
    green: '#d5ff80',
    cyan: '#95e6cb',
    func: '#ffcd66',
    builtin: '#f28779',
    typeBlue: '#73d0ff',
    annotation: '#d9be98',
    darkGreen: '#87d96c',
    deleted: '#f27983',
    changed: '#80bfff',
    invalid: '#ff6666',
  }),
}
