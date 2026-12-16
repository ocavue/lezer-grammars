import * as stylex from '@stylexjs/stylex'

const DARK = '@media (prefers-color-scheme: dark)'

export const shadows = stylex.defineVars({
  none: 'none',
  xs: {
    default: '0 1px 2px rgba(15, 16, 20, 0.05)',
    [DARK]: '0 1px 2px rgba(0, 0, 0, 0.32)',
  },
  sm: {
    default: '0 1px 3px rgba(15, 16, 20, 0.07), 0 1px 2px rgba(15, 16, 20, 0.04)',
    [DARK]: '0 2px 6px rgba(0, 0, 0, 0.42)',
  },
  md: {
    default: '0 8px 24px rgba(15, 16, 20, 0.09), 0 2px 6px rgba(15, 16, 20, 0.05)',
    [DARK]: '0 10px 28px rgba(0, 0, 0, 0.56)',
  },
  lg: {
    default: '0 20px 44px rgba(15, 16, 20, 0.14), 0 4px 12px rgba(15, 16, 20, 0.06)',
    [DARK]: '0 22px 48px rgba(0, 0, 0, 0.72)',
  },
  focusRing: {
    default: '0 0 0 2px rgba(67, 56, 202, 0.35)',
    [DARK]: '0 0 0 2px rgba(147, 164, 255, 0.45)',
  },
})
