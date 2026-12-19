import { createAyuRules } from '../families/ayu.ts'
import type { LezerTheme } from '../types.ts'

const fg = '#5c6166'

export const theme: LezerTheme = {
  name: 'ayu-light',
  displayName: 'Ayu Light',
  type: 'light',
  fg,
  bg: '#f8f9fa',
  rules: /* @__PURE__ */ createAyuRules({
    fg,
    gray: '#adaeb1',
    keyword: '#fa8532',
    operator: '#f2a191',
    tag: '#55b4d4',
    purple: '#a37acc',
    lightGray: '#5c6166b3',
    angleBracket: '#55b4d480',
    green: '#86b300',
    cyan: '#4cbf99',
    func: '#eba400',
    builtin: '#f07171',
    typeBlue: '#22a4e6',
    annotation: '#e59645',
    darkGreen: '#6cbf43',
    deleted: '#ff7383',
    changed: '#478acc',
    invalid: '#e65050',
  }),
}
