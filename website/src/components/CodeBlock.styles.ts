import * as stylex from '@stylexjs/stylex'

import {
  colors,
  fonts,
  fontSizes,
  lineHeights,
  radii,
  sizes,
  space,
} from '../styles/tokens.stylex.ts'

export const codeBlockStyles = stylex.create({
  block: {
    position: 'relative',
    minWidth: 0,
  },
  pre: {
    margin: 0,
    paddingBlock: space.lg,
    paddingInlineStart: space.lg,
    paddingInlineEnd: `calc(${space.lg} + ${sizes.control})`,
    overflowX: 'auto',
    borderWidth: sizes.hairline,
    borderStyle: 'solid',
    borderColor: colors.border,
    borderRadius: radii.lg,
    backgroundColor: colors.surface,
    color: colors.text,
    fontFamily: fonts.mono,
    fontSize: fontSizes.sm,
    lineHeight: lineHeights.code,
    tabSize: sizes.tab,
  },
  copy: {
    position: 'absolute',
    top: space.sm,
    right: space.sm,
    borderRadius: radii.md,
    backgroundColor: colors.surface,
  },
})
