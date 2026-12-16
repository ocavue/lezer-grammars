import * as stylex from '@stylexjs/stylex'

import { colors, fonts, fontSizes, radii, sizes, space } from '../styles/tokens.stylex.ts'

export const copyStyles = stylex.create({
  command: {
    display: 'flex',
    alignItems: 'center',
    gap: space.sm,
    maxWidth: '100%',
    minHeight: sizes.controlLarge,
    paddingInlineStart: space.lg,
    paddingInlineEnd: space.xs,
    borderWidth: sizes.hairline,
    borderStyle: 'solid',
    borderColor: colors.border,
    borderRadius: radii.lg,
    backgroundColor: colors.surface,
  },
  code: {
    flexGrow: 1,
    minWidth: 0,
    overflowX: 'auto',
    whiteSpace: 'nowrap',
    fontFamily: fonts.mono,
    fontSize: fontSizes.sm,
    color: colors.text,
    scrollbarWidth: 'none',
  },
  prompt: {
    color: colors.textFaint,
    userSelect: 'none',
  },
})
