import type { LezerTheme } from '../types.ts'

import { createCatppuccinTheme } from './_families/catppuccin.ts'

export const theme: LezerTheme = /* @__PURE__ */ createCatppuccinTheme(
  'catppuccin-latte',
  'Catppuccin Latte',
  'light',
  {
    fg: '#4c4f69',
    bg: '#eff1f5',
    darkerBlue: '#7c7f93',
    purple: '#8839ef',
    red: '#d20f39',
    cyan: '#179299',
    green: '#40a02b',
    pink: '#ea76cb',
    darkOrange: '#fe640b',
    blue: '#1e66f5',
    lightRed: '#e64553',
    orange: '#df8e1d',
    darkBlue: '#6c6f85',
  },
)
