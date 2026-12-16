import * as stylex from '@stylexjs/stylex'

export const typography = stylex.defineVars({
  fontSans: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  fontMono:
    "'JetBrains Mono', 'SF Mono', 'Fira Code', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",

  size2xs: '0.6875rem',
  sizeXs: '0.75rem',
  sizeSm: '0.8125rem',
  sizeMd: '0.875rem',
  sizeBase: '0.9375rem',
  sizeLg: '1.125rem',
  sizeXl: '1.375rem',
  sizeCode: '0.84375rem',

  weightRegular: '400',
  weightMedium: '500',
  weightSemibold: '600',
  weightBold: '700',

  leadingTight: '1.2',
  leadingNormal: '1.45',
  leadingRelaxed: '1.6',
  leadingCode: '1.65',

  trackingTight: '-0.02em',
  trackingNormal: '0em',
  trackingWide: '0.04em',
})
