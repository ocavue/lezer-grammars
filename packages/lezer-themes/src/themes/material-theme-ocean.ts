import type { LezerTheme } from '../types.ts'

import { createMaterialThemeTheme } from './_families/material-theme.ts'

export const theme: LezerTheme = /* @__PURE__ */ createMaterialThemeTheme(
  'material-theme-ocean',
  'Material Theme Ocean',
  'dark',
  {
    fg: '#babed8',
    bg: '#0f111a',
    gray: '#464b5d',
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
