import * as stylex from '@stylexjs/stylex'

import { media } from '../styles/media.stylex.ts'
import {
  colors,
  effects,
  fonts,
  fontSizes,
  fontWeights,
  layers,
  letterSpacings,
  motion,
  radii,
  sizes,
  space,
} from '../styles/tokens.stylex.ts'

export const headerStyles = stylex.create({
  header: {
    position: 'sticky',
    top: 0,
    zIndex: layers.header,
    height: sizes.header,
    borderBottomWidth: sizes.hairline,
    borderBottomStyle: 'solid',
    borderBottomColor: colors.border,
    backgroundColor: colors.headerBg,
    backdropFilter: effects.backdrop,
  },
  inner: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
    width: '100%',
    maxWidth: sizes.content,
    height: '100%',
    marginInline: 'auto',
    paddingInline: space.page,
  },
  wide: {
    maxWidth: `calc(${sizes.content} + ${sizes.sidebar})`,
  },
  brand: {
    display: 'flex',
    alignItems: 'center',
    gap: space.sm,
    borderRadius: radii.md,
    color: colors.text,
    textDecorationLine: 'none',
    fontFamily: fonts.mono,
    fontSize: fontSizes.md,
    fontWeight: fontWeights.semibold,
    letterSpacing: letterSpacings.tight,
  },
  brandText: {
    whiteSpace: 'nowrap',
  },
  brandDim: {
    color: colors.textMuted,
  },
  nav: {
    display: 'flex',
    alignItems: 'center',
    gap: space.xs,
  },
  link: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: space.xxs,
    height: sizes.control,
    paddingInline: {
      default: space.sm,
      [media.md]: space.md,
    },
    borderRadius: radii.md,
    color: {
      default: colors.textMuted,
      ':hover': colors.text,
    },
    backgroundColor: {
      default: 'transparent',
      ':hover': colors.surfaceHover,
    },
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.medium,
    textDecorationLine: 'none',
    whiteSpace: 'nowrap',
    transitionProperty: 'color, background-color',
    transitionDuration: motion.fast,
  },
  hideSmall: {
    display: {
      default: 'none',
      [media.md]: 'inline-flex',
    },
  },
})
