import * as stylex from '@stylexjs/stylex'

const DARK = '@media (prefers-color-scheme: dark)'

export const shadows = stylex.defineVars({
  none: 'none',
  xs: {
    default: '0 1px 2px rgba(15, 16, 20, 0.05)',
    [DARK]: '0 1px 2px rgba(0, 0, 0, 0.36)',
  },
  sm: {
    default: '0 2px 6px rgba(15, 16, 20, 0.06), 0 1px 2px rgba(15, 16, 20, 0.04)',
    [DARK]: '0 2px 8px rgba(0, 0, 0, 0.45)',
  },
  md: {
    default: '0 10px 28px rgba(15, 16, 20, 0.08), 0 2px 8px rgba(15, 16, 20, 0.04)',
    [DARK]: '0 12px 32px rgba(0, 0, 0, 0.58)',
  },
  lg: {
    default: '0 20px 48px rgba(15, 16, 20, 0.12), 0 6px 16px rgba(15, 16, 20, 0.05)',
    [DARK]: '0 24px 56px rgba(0, 0, 0, 0.74)',
  },
  showcase: {
    default:
      '0 24px 64px -16px rgba(17, 18, 22, 0.14), 0 4px 16px -4px rgba(17, 18, 22, 0.06), 0 0 0 1px rgba(17, 18, 22, 0.06)',
    [DARK]:
      '0 28px 80px -16px rgba(0, 0, 0, 0.85), 0 0 40px -12px rgba(99, 102, 241, 0.18), 0 0 0 1px rgba(255, 255, 255, 0.09)',
  },
  cardHover: {
    default: '0 12px 28px -8px rgba(17, 18, 22, 0.10), 0 2px 6px rgba(17, 18, 22, 0.04)',
    [DARK]: '0 14px 32px -8px rgba(0, 0, 0, 0.65), 0 0 24px -8px rgba(129, 140, 248, 0.16)',
  },
  focusRing: {
    default: '0 0 0 2px rgba(67, 56, 202, 0.35)',
    [DARK]: '0 0 0 2px rgba(147, 164, 255, 0.45)',
  },
})
