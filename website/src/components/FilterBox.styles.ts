import * as stylex from '@stylexjs/stylex'

import { media } from '../styles/media.stylex.ts'
import { colors, fonts, fontSizes, motion, radii, sizes, space } from '../styles/tokens.stylex.ts'

export const filterBoxStyles = stylex.create({
  box: {
    display: 'flex',
    alignItems: 'center',
    gap: space.sm,
    flexGrow: 1,
    minWidth: 0,
    height: sizes.controlLarge,
    paddingInline: space.md,
    borderRadius: radii.full,
    borderWidth: sizes.hairline,
    borderStyle: 'solid',
    borderColor: {
      default: colors.border,
      ':focus-within': colors.accent,
    },
    backgroundColor: colors.surface,
    color: colors.textFaint,
    transitionProperty: 'border-color',
    transitionDuration: motion.fast,
  },
  input: {
    flexGrow: 1,
    minWidth: 0,
    padding: 0,
    borderWidth: 0,
    backgroundColor: 'transparent',
    color: colors.text,
    fontFamily: fonts.sans,
    fontSize: fontSizes.md,
    outlineStyle: 'none',
    '::placeholder': {
      color: colors.textFaint,
    },
  },
  kbd: {
    display: {
      default: 'none',
      [media.hover]: 'inline-grid',
    },
    placeItems: 'center',
    minWidth: space.xl,
    paddingInline: space.xs,
    borderWidth: sizes.hairline,
    borderStyle: 'solid',
    borderColor: colors.border,
    borderRadius: radii.sm,
    fontFamily: fonts.mono,
    fontSize: fontSizes.xs,
    color: colors.textMuted,
  },
})
