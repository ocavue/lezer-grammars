import { createKanagawaRules } from '../families/kanagawa.ts'
import type { LezerTheme } from '../types.ts'

const fg = '#c5c9c5'

export const theme: LezerTheme = {
  name: 'kanagawa-dragon',
  displayName: 'Kanagawa Dragon',
  type: 'dark',
  fg,
  bg: '#181616',
  rules: /* @__PURE__ */ createKanagawaRules({
    fg,
    gray: '#737c73',
    purple: '#8992a7',
    moduleKeyword: '#b6927b',
    yellow: '#c4b28a',
    self: '#c4746e',
    punctuation: '#9e9b93',
    green: '#8a9a7b',
    regexp: '#b98d7b',
    escape: '#949fb5',
    pink: '#a292a3',
    func: '#8ba4b0',
    cyan: '#8ea4a2',
    macro: '#c4746e',
    lightGreen: '#76946a',
    deleted: '#c34043',
    changed: '#dca561',
    invalid: '#e82424',
  }),
}
