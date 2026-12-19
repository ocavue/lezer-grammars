import type { LezerTheme } from '../types.ts'

import { createDraculaTheme } from './_families/dracula.ts'

export const theme: LezerTheme = /* @__PURE__ */ createDraculaTheme(
  'dracula',
  'Dracula Theme',
  'dark',
  {
    fg: '#f8f8f2',
    bg: '#282a36',
    comment: '#6272a4',
    pink: '#ff79c6',
    purple: '#bd93f9',
    yellow: '#f1fa8c',
    cyan: '#8be9fd',
    green: '#50fa7b',
    orange: '#ffb86c',
    red: '#ff5555',
  },
)
