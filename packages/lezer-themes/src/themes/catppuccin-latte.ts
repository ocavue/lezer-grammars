import { createCatppuccinRules } from '../families/catppuccin.ts'
import type { LezerTheme } from '../types.ts'

const fg = '#4c4f69'

export const theme: LezerTheme = {
  name: 'catppuccin-latte',
  displayName: 'Catppuccin Latte',
  type: 'light',
  fg,
  bg: '#eff1f5',
  rules: /* @__PURE__ */ createCatppuccinRules({
    fg,
    overlay2: '#7c7f93',
    mauve: '#8839ef',
    red: '#d20f39',
    teal: '#179299',
    green: '#40a02b',
    pink: '#ea76cb',
    peach: '#fe640b',
    blue: '#1e66f5',
    yellow: '#df8e1d',
    subtext0: '#6c6f85',
  }),
}
