import type { LezerTheme } from '../types.ts'

import { createDraculaTheme } from './_families/dracula.ts'

export const theme: LezerTheme = /* @__PURE__ */ createDraculaTheme(
  'dracula-soft',
  'Dracula Theme Soft',
  'dark',
  {
    fg: '#f6f6f4',
    bg: '#282a36',
    gray: '#7b7f8b',
    pink: '#f286c4',
    purple: '#bf9eee',
    yellow: '#e7ee98',
    cyan: '#97e1f1',
    orange: '#ffb86c',
    green: '#62e884',
    red: '#ee6666',
  },
)
