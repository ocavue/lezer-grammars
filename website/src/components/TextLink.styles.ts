import * as stylex from '@stylexjs/stylex'

import { colors, radii } from '../styles/tokens.stylex.ts'

export const textLinkStyles = stylex.create({
  link: {
    borderRadius: radii.sm,
    color: colors.accent,
    textDecorationLine: {
      default: 'none',
      ':hover': 'underline',
    },
  },
})
