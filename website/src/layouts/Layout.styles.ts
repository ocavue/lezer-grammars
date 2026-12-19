import * as stylex from '@stylexjs/stylex'

import {
  colors,
  fonts,
  fontSizes,
  lineHeights,
  sizes,
  space,
  layers,
  radii,
} from '../styles/tokens.stylex.ts'

export const layoutStyles = stylex.create({
  html: {
    backgroundColor: colors.canvas,
    color: colors.text,
    fontFamily: fonts.sans,
    lineHeight: lineHeights.normal,
    textSizeAdjust: '100%',
    WebkitFontSmoothing: 'antialiased',
    scrollPaddingTop: `calc(${sizes.header} + ${space.lg})`,
    overflowY: 'scroll',
    accentColor: colors.accent,
  },
  body: {
    margin: 0,
    minHeight: '100dvh',
    display: 'flex',
    flexDirection: 'column',
  },
  skipLink: {
    position: 'absolute',
    insetInlineStart: space.lg,
    top: space.sm,
    zIndex: layers.header,
    paddingBlock: space.sm,
    paddingInline: space.lg,
    borderRadius: radii.md,
    backgroundColor: colors.accent,
    color: colors.accentText,
    fontSize: fontSizes.sm,
    transform: {
      default: 'translateY(-200%)',
      ':focus': 'none',
    },
  },
})
