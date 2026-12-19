import * as stylex from '@stylexjs/stylex'

import { media } from './media.stylex.ts'

export const colors = stylex.defineVars({
  canvas: 'light-dark(#f7f6f2, #0d0f11)',
  surface: 'light-dark(#ffffff, #15181b)',
  surfaceSunken: 'light-dark(#efede6, #0a0c0d)',
  surfaceHover: 'light-dark(#f1efe8, #1d2125)',
  surfaceSunkenHover: 'light-dark(#e3dfd4, #1d2125)',
  border: 'light-dark(#e3dfd4, #252a2f)',
  text: 'light-dark(#1c1a15, #e9ebee)',
  textMuted: 'light-dark(#5c574b, #a4acb5)',
  textFaint: 'light-dark(#6f6a5d, #878f98)',
  accent: 'light-dark(#0b7355, #5ad1a6)',
  accentHover: 'light-dark(#085e45, #7fe0bd)',
  accentText: 'light-dark(#ffffff, #04140e)',
  accentSoft: 'light-dark(#dcf1e8, #0f2a21)',
  danger: 'light-dark(#c4261b, #ff7a6b)',
  dangerSoft: 'light-dark(#fbe3df, #3a1714)',
  selection: 'light-dark(rgb(11 115 85 / 0.2), rgb(90 209 166 / 0.28))',
  highlight: 'light-dark(rgb(11 115 85 / 0.1), rgb(90 209 166 / 0.12))',
  headerBg: 'light-dark(rgb(247 246 242 / 0.82), rgb(13 15 17 / 0.82))',
  overlay: 'light-dark(rgb(28 26 21 / 0.32), rgb(0 0 0 / 0.6))',
})

export const syntax = stylex.defineVars({
  comment: 'light-dark(#676d74, #8b949e)',
  keyword: 'light-dark(#c4213a, #ff7b8a)',
  string: 'light-dark(#0a7240, #7ee2a0)',
  number: 'light-dark(#0a6884, #5fd3e6)',
  atom: 'light-dark(#7a3fd6, #cfa6ff)',
  property: 'light-dark(#0550ae, #7cbcff)',
  func: 'light-dark(#8f3a00, #ffaa6b)',
  type: 'light-dark(#a8197c, #f78bc8)',
  tag: 'light-dark(#116329, #8ddb8c)',
  meta: 'light-dark(#875f00, #e6bf55)',
  escape: 'light-dark(#a4133a, #ffa0b0)',
  link: 'light-dark(#0a5bd1, #6cb1ff)',
  operator: 'light-dark(#4f5660, #b4bcc6)',
  punctuation: 'light-dark(#676d74, #8b949e)',
  heading: 'light-dark(#0550ae, #7cbcff)',
  invalid: 'light-dark(#c4261b, #ff7a6b)',
})

export const fonts = stylex.defineVars({
  sans: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
  mono: 'ui-monospace, "SF Mono", SFMono-Regular, "Cascadia Code", "JetBrains Mono", Menlo, Consolas, "Liberation Mono", monospace',
})

export const fontSizes = stylex.defineVars({
  xxs: '0.6875rem',
  xs: '0.75rem',
  sm: '0.875rem',
  md: '1rem',
  lg: '1.125rem',
  xl: '1.375rem',
  xxl: '1.75rem',
  display: 'clamp(2.25rem, 1.4rem + 3.6vw, 4.25rem)',
  code: { default: '0.875rem', [media.coarse]: '1rem' },
})

export const lineHeights = stylex.defineVars({
  tight: '1.1',
  badge: '1.4',
  snug: '1.3',
  normal: '1.55',
  code: '1.65',
})

export const fontWeights = stylex.defineVars({
  normal: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
})

export const letterSpacings = stylex.defineVars({
  tight: '-0.025em',
  wide: '0.08em',
})

export const space = stylex.defineVars({
  xxs: '0.125rem',
  xs: '0.25rem',
  sm: '0.5rem',
  md: '0.75rem',
  lg: '1rem',
  xl: '1.5rem',
  xxl: '2rem',
  xxxl: '3rem',
  huge: '4.5rem',
  page: { default: '1rem', [media.md]: '1.5rem' },
})

export const sizes = stylex.defineVars({
  hairline: '1px',
  ring: '2px',
  icon: '1.125rem',
  touchTarget: '1.5rem',
  control: '2.25rem',
  controlLarge: '2.75rem',
  header: '3.5rem',
  sidebar: '15rem',
  inspectorMin: '16rem',
  editorPaneMin: '26rem',
  splitHandle: '0.25rem',
  content: '76rem',
  prose: '38rem',
  article: '48rem',
  sheetMax: '80dvh',
  card: '17rem',
  tab: '4',
})

export const radii = stylex.defineVars({
  sm: '0.375rem',
  md: '0.625rem',
  lg: '0.875rem',
  xl: '1.25rem',
  full: '999px',
})

export const shadows = stylex.defineVars({
  sm: '0 1px 2px light-dark(rgb(28 26 21 / 0.06), rgb(0 0 0 / 0.5))',
  md: '0 1px 2px light-dark(rgb(28 26 21 / 0.05), rgb(0 0 0 / 0.5)), 0 6px 20px -6px light-dark(rgb(28 26 21 / 0.12), rgb(0 0 0 / 0.7))',
  lg: '0 2px 4px light-dark(rgb(28 26 21 / 0.06), rgb(0 0 0 / 0.5)), 0 24px 48px -16px light-dark(rgb(28 26 21 / 0.22), rgb(0 0 0 / 0.8))',
})

export const motion = stylex.defineVars({
  fast: { default: '120ms', [media.reducedMotion]: '0ms' },
  normal: { default: '200ms', [media.reducedMotion]: '0ms' },
  ease: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
  easeInOut: 'cubic-bezier(0.65, 0, 0.35, 1)',
  menuOpen: { default: '600ms', [media.reducedMotion]: '0ms' },
  menuClose: { default: '280ms', [media.reducedMotion]: '0ms' },
  menuItem: { default: '420ms', [media.reducedMotion]: '0ms' },
  menuStagger: { default: '45ms', [media.reducedMotion]: '0ms' },
})

export const effects = stylex.defineVars({
  backdrop: 'saturate(1.4) blur(12px)',
  glow: 'radial-gradient(50% 70% at 85% 10%, light-dark(rgb(11 115 85 / 0.13), rgb(90 209 166 / 0.1)), transparent 70%), radial-gradient(40% 50% at 5% 0%, light-dark(rgb(5 80 174 / 0.07), rgb(124 188 255 / 0.06)), transparent 70%)',
  fade: 'linear-gradient(to bottom, black 55%, transparent)',
  lift: 'translateY(-2px)',
})

export const layers = stylex.defineVars({
  raised: '1',
  sticky: '2',
  header: '10',
})

export const split = stylex.defineVars({
  inspectorWidth: '22rem',
})
