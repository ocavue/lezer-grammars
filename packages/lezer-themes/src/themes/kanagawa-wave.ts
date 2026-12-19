import { createKanagawaRules } from '../families/kanagawa.ts'
import type { LezerTheme } from '../types.ts'

const fg = '#dcd7ba'

export const theme: LezerTheme = {
  name: 'kanagawa-wave',
  displayName: 'Kanagawa Wave',
  type: 'dark',
  fg,
  bg: '#1f1f28',
  rules: /* @__PURE__ */ createKanagawaRules({
    fg,
    gray: '#727169',
    purple: '#957fb8',
    moduleKeyword: '#ffa066',
    yellow: '#e6c384',
    self: '#ff5d62',
    punctuation: '#9cabca',
    green: '#98bb6c',
    regexp: '#c0a36e',
    escape: '#7fb4ca',
    pink: '#d27e99',
    func: '#7e9cd8',
    cyan: '#7aa89f',
    macro: '#e46876',
    lightGreen: '#76946a',
    deleted: '#c34043',
    changed: '#dca561',
    invalid: '#e82424',
  }),
}
