import * as stylex from '@stylexjs/stylex'

import { media } from '../styles/media.stylex.ts'
import { colors, fontSizes, radii, sizes, space } from '../styles/tokens.stylex.ts'

export const footerStyles = stylex.create({
  footer: {
    marginTop: 'auto',
    borderTopWidth: sizes.hairline,
    borderTopStyle: 'solid',
    borderTopColor: colors.border,
  },
  inner: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.md,
    paddingBlock: space.xl,
    paddingInline: {
      default: space.lg,
      [media.md]: space.xl,
    },
    color: colors.textMuted,
    fontSize: fontSizes.sm,
  },
  text: {
    margin: space.none,
  },
  link: {
    borderRadius: radii.sm,
    color: {
      default: colors.textMuted,
      ':hover': colors.accent,
    },
    textDecorationLine: 'underline',
    textDecorationColor: colors.borderStrong,
    textUnderlineOffset: space.xs,
  },
})
