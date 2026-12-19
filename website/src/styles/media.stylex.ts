import * as stylex from '@stylexjs/stylex'

export const media = stylex.defineConsts({
  md: '@media (min-width: 48rem)',
  lg: '@media (min-width: 64rem)',
  sidebar: '@media (min-width: 80rem)',
  wide: '@container (min-width: 60rem)',
  hover: '@media (hover: hover)',
  coarse: '@media (pointer: coarse)',
  reducedMotion: '@media (prefers-reduced-motion: reduce)',
  dark: '@media (prefers-color-scheme: dark)',
})
