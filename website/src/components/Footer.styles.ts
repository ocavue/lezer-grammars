import * as stylex from '@stylexjs/stylex'

import { colors, fontSizes, sizes, space } from '../styles/tokens.stylex.ts'

export const footerStyles = stylex.create({
  footer: {
    marginTop: 'auto',
    borderTopWidth: sizes.hairline,
    borderTopStyle: 'solid',
    borderTopColor: colors.border,
  },
  inner: {
    margin: 0,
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
})
