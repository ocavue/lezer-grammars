import * as stylex from '@stylexjs/stylex'

import { colors, fontWeights, radii, space } from '../tokens.stylex.ts'

export const notFoundStyles = stylex.create({
  main: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: space.md,
  },
  link: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: space.xs,
    borderRadius: radii.sm,
    color: colors.accent,
    fontWeight: fontWeights.semibold,
    textDecorationLine: 'none',
  },
})
