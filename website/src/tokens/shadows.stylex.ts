import * as stylex from '@stylexjs/stylex'

import { media } from './media.stylex.ts'
import { darkPalette, lightPalette } from './palette.stylex.ts'

export const shadows = stylex.defineVars({
  xs: { default: lightPalette.shadowXs, [media.dark]: darkPalette.shadowXs },
  sm: { default: lightPalette.shadowSm, [media.dark]: darkPalette.shadowSm },
  md: { default: lightPalette.shadowMd, [media.dark]: darkPalette.shadowMd },
  lg: { default: lightPalette.shadowLg, [media.dark]: darkPalette.shadowLg },
  showcase: { default: lightPalette.shadowShowcase, [media.dark]: darkPalette.shadowShowcase },
  cardHover: { default: lightPalette.shadowCardHover, [media.dark]: darkPalette.shadowCardHover },
  focusRing: { default: lightPalette.shadowFocusRing, [media.dark]: darkPalette.shadowFocusRing },
})
