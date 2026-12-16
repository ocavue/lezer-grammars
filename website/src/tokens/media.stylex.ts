import * as stylex from '@stylexjs/stylex'

export const media = stylex.defineConsts({
  dark: '@media (prefers-color-scheme: dark)',
  hoverFine: '@media (hover: hover) and (pointer: fine)',
  reducedMotion: '@media (prefers-reduced-motion: reduce)',
  tablet: '@media (max-width: 960px)',
  mobile: '@media (max-width: 720px)',
})
