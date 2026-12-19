import * as stylex from '@stylexjs/stylex'

import { sizes, space } from '../styles/tokens.stylex.ts'

export const iconStyles = stylex.create({
  icon: {
    display: 'block',
    flexShrink: 0,
    width: sizes.icon,
    height: sizes.icon,
  },
  small: {
    width: space.lg,
    height: space.lg,
  },
  superscript: {
    width: '0.7em',
    height: '0.7em',
    translate: '0 -0.2em',
  },
})
