import * as stylex from '@stylexjs/stylex'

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
    paddingInline: space.page,
    color: colors.textMuted,
    fontSize: fontSizes.sm,
  },
  license: {
    margin: 0,
  },
  nav: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: space.lg,
  },
  link: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: space.xxs,
    borderRadius: radii.sm,
    color: {
      default: colors.textMuted,
      ':hover': colors.text,
    },
    textDecorationLine: 'none',
  },
})
