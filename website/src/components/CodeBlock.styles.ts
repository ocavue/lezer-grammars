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
  pre: {
    margin: space.none,
    paddingBlock: space.lg,
    paddingInline: space.lg,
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
})
