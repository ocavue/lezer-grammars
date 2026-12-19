import type { LezerTheme } from '../types.ts'

import { createMaterialThemeTheme } from './_families/material-theme.ts'

export const theme: LezerTheme = /* @__PURE__ */ createMaterialThemeTheme(
  'material-theme-darker',
  'Material Theme Darker',
  'dark',
  {
    fg: '#eeffff',
    bg: '#212121',
    gray: '#545454',
    blue: '#89ddff',
    purple: '#c792ea',
    lightRed: '#f78c6c',
    green: '#c3e88d',
    lighterRed: '#ff9cac',
    darkBlue: '#82aaff',
    red: '#f07178',
    orange: '#ffcb6b',
  },
)
