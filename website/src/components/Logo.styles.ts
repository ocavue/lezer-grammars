import * as stylex from '@stylexjs/stylex'

import { colors, sizes } from '../styles/tokens.stylex.ts'

export const logoStyles = stylex.create({
  logo: {
    flexShrink: 0,
    width: sizes.control,
    height: sizes.control,
  },
  tile: {
    fill: colors.accent,
  },
  edge: {
    stroke: colors.accentText,
    strokeWidth: 2.5,
    strokeLinecap: 'round',
  },
  node: {
    fill: colors.accentText,
  },
})
