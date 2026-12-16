import * as stylex from '@stylexjs/stylex'

import { colors, fonts, fontSizes, lineHeights, sizes, space } from '../styles/tokens.stylex.ts'

export const treePathStyles = stylex.create({
  root: {
    display: 'block',
  },
  path: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: space.xxs,
    margin: 0,
    paddingBlock: space.sm,
    paddingInline: space.md,
    borderBottomWidth: sizes.hairline,
    borderBottomStyle: 'solid',
    borderBottomColor: colors.border,
    listStyle: 'none',
    fontFamily: fonts.mono,
    fontSize: fontSizes.xs,
    lineHeight: lineHeights.snug,
  },
})
