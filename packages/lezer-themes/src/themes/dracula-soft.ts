import { createDraculaRules } from '../families/dracula.ts'
import type { LezerTheme } from '../types.ts'

const fg = '#f6f6f4'

export const theme: LezerTheme = {
  name: 'dracula-soft',
  displayName: 'Dracula Theme Soft',
  type: 'dark',
  fg,
  bg: '#282a36',
  rules: /* @__PURE__ */ createDraculaRules({
    fg,
    comment: '#7b7f8b',
    pink: '#f286c4',
    purple: '#bf9eee',
    yellow: '#e7ee98',
    cyan: '#97e1f1',
    green: '#62e884',
    orange: '#ffb86c',
    red: '#ee6666',
  }),
}
