import type { LezerTheme } from '../types.ts'

import { createCatppuccinTheme } from './_families/catppuccin.ts'

export const theme: LezerTheme = /* @__PURE__ */ createCatppuccinTheme(
  'catppuccin-latte',
  'Catppuccin Latte',
  'light',
  {
    fg: '#4c4f69',
    bg: '#eff1f5',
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
  },
)
