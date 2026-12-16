import * as stylex from '@stylexjs/stylex'

import {
  colors,
  fontSizes,
  fontWeights,
  letterSpacings,
  radii,
  sizes,
  space,
} from '../tokens.stylex.ts'

export const quickStartStyles = stylex.create({
  page: {
    display: 'flex',
    flexDirection: 'column',
    gap: space.md,
    width: '100%',
    maxWidth: `calc(${sizes.article} + ${space.page} * 2)`,
    marginInline: 'auto',
    paddingInline: space.page,
    paddingBlock: space.xxl,
  },
  title: {
    margin: 0,
    fontSize: fontSizes.xxl,
    fontWeight: fontWeights.bold,
    letterSpacing: letterSpacings.tight,
  },
  use: {
    display: 'flex',
    flexDirection: 'column',
    gap: space.md,
    marginBlockStart: space.xl,
    scrollMarginTop: `calc(${sizes.header} + ${space.lg})`,
  },
  heading: {
    margin: 0,
    fontSize: fontSizes.xl,
    fontWeight: fontWeights.bold,
  },
  text: {
    margin: 0,
    color: colors.textMuted,
  },
  link: {
    borderRadius: radii.sm,
    color: colors.accent,
    textDecorationLine: {
      default: 'none',
      ':hover': 'underline',
    },
  },
})
