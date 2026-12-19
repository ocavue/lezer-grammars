import { createKanagawaRules } from '../families/kanagawa.ts'
import type { LezerTheme } from '../types.ts'

const fg = '#545464'

export const theme: LezerTheme = {
  name: 'kanagawa-lotus',
  displayName: 'Kanagawa Lotus',
  type: 'light',
  fg,
  bg: '#f2ecbc',
  rules: /* @__PURE__ */ createKanagawaRules({
    fg,
    gray: '#716e61',
    purple: '#624c83',
    moduleKeyword: '#cc6d00',
    yellow: '#77713f',
    self: '#d9a594',
    punctuation: '#4e8ca2',
    green: '#6f894e',
    regexp: '#836f4a',
    escape: '#6693bf',
    pink: '#b35b79',
    func: '#4d699b',
    cyan: '#597b75',
    macro: '#c84053',
    lightGreen: '#6e915f',
    deleted: '#d7474b',
    changed: '#de9800',
    invalid: '#e82424',
  }),
}
