import * as stylex from '@stylexjs/stylex'

export const media = stylex.defineConsts({
  md: '@media (min-width: 48rem)',
  lg: '@media (min-width: 64rem)',
  popover: '@media (48rem <= width < 90rem)',
  sidebar: '@media (min-width: 90rem)',
  wide: '@container (min-width: 52rem)',
  twoCards: '@container (min-width: 35rem)',
  threeCards: '@container (min-width: 53rem)',
  hover: '@media (hover: hover)',
  fine: '@media (pointer: fine)',
  coarse: '@media (pointer: coarse)',
  reducedMotion: '@media (prefers-reduced-motion: reduce)',
  dark: '@media (prefers-color-scheme: dark)',
})
