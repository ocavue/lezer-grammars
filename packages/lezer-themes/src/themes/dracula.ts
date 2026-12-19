import { createDraculaRules } from '../families/dracula.ts'
import type { LezerTheme } from '../types.ts'

const fg = '#f8f8f2'

export const theme: LezerTheme = {
  name: 'dracula',
  displayName: 'Dracula Theme',
  type: 'dark',
  fg,
  bg: '#282a36',
  rules: /* @__PURE__ */ createDraculaRules({
    fg,
    comment: '#6272a4',
    pink: '#ff79c6',
    purple: '#bd93f9',
    yellow: '#f1fa8c',
    cyan: '#8be9fd',
    green: '#50fa7b',
    orange: '#ffb86c',
    red: '#ff5555',
  }),
}
