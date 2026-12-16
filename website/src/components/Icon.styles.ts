import * as stylex from '@stylexjs/stylex'

import { sizes, space } from '../styles/tokens.stylex.ts'

export const iconStyles = stylex.create({
  icon: {
    flexShrink: 0,
    width: sizes.icon,
    height: sizes.icon,
  },
  small: {
    width: space.lg,
    height: space.lg,
  },
  filled: {
    fill: 'currentColor',
  },
  stroked: {
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
  },
})
