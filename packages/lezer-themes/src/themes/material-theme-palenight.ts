import type { LezerTheme } from '../types.ts'

import { createMaterialThemeTheme } from './_families/material-theme.ts'

export const theme: LezerTheme = /* @__PURE__ */ createMaterialThemeTheme(
  'material-theme-palenight',
  'Material Theme Palenight',
  'dark',
  {
    fg: '#babed8',
    bg: '#292d3e',
    gray: '#676e95',
    blue: '#89ddff',
    purple: '#c792ea',
    lightRed: '#f78c6c',
    green: '#c3e88d',
    lighterRed: '#ff9cac',
    red: '#f07178',
    darkBlue: '#82aaff',
    orange: '#ffcb6b',
  },
)
