import * as stylex from '@stylexjs/stylex'

export const typography = stylex.defineVars({
  fontDisplay: "'Space Grotesk', 'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
  fontSerif: "'Instrument Serif', Georgia, 'Times New Roman', serif",
  fontSans: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  fontMono:
    "'JetBrains Mono', 'SF Mono', 'Fira Code', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",

  size2xs: '0.6875rem',
  sizeXs: '0.75rem',
  sizeSm: '0.8125rem',
  sizeMd: '0.875rem',
  sizeBase: '0.9375rem',
  sizeSubtitle: '1.0625rem',
  sizeLg: '1.125rem',
  sizeSection: 'clamp(1.625rem, 3vw, 2.375rem)',
  sizeHero: 'clamp(2.5rem, 6.2vw, 4.5rem)',
  sizeHeroSerif: 'clamp(2.85rem, 7vw, 5.15rem)',
  sizeCode: '0.84375rem',
  sizeCodePreview: '0.75rem',

  weightRegular: '400',
  weightMedium: '500',
  weightSemibold: '600',
  weightBold: '700',

  leadingHero: '1.04',
  leadingTight: '1.2',
  leadingNormal: '1.5',
  leadingRelaxed: '1.65',
  leadingCode: '1.65',
  codeLineHeight: '1.65em',

  trackingDisplay: '-0.035em',
  trackingTight: '-0.02em',
  trackingNormal: '0em',
  trackingWide: '0.06em',
})
