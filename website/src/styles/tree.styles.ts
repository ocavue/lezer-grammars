import * as stylex from '@stylexjs/stylex'

import { media } from './media.stylex.ts'
import {
  colors,
  fonts,
  fontSizes,
  lineHeights,
  motion,
  radii,
  sizes,
  space,
  syntax,
} from './tokens.stylex.ts'

export const treeStyles = stylex.create({
  list: {
    margin: 0,
    padding: 0,
    listStyle: 'none',
    fontFamily: fonts.mono,
    fontSize: fontSizes.xs,
    lineHeight: lineHeights.code,
  },
  row: {
    display: 'flex',
    alignItems: 'stretch',
    width: '100%',
    minHeight: { default: 'auto', [media.coarse]: sizes.touchTarget },
    paddingBlock: 0,
    paddingInline: space.sm,
    borderWidth: 0,
    borderRadius: radii.sm,
    color: colors.text,
    backgroundColor: {
      default: 'transparent',
      ':hover': colors.surfaceHover,
    },
    font: 'inherit',
    textAlign: 'start',
    cursor: 'pointer',
    transitionProperty: 'background-color',
    transitionDuration: motion.fast,
  },
  active: {
    backgroundColor: {
      default: colors.accentSoft,
      ':hover': colors.accentSoft,
    },
  },
  indent: (depth: number) => ({
    flexShrink: 0,
    width: `calc(${depth} * ${space.md})`,
    backgroundImage: `repeating-linear-gradient(to right, transparent 0 ${space.xs}, ${colors.border} ${space.xs} calc(${space.xs} + ${sizes.hairline}), transparent calc(${space.xs} + ${sizes.hairline}) ${space.md})`,
  }),
  name: {
    minWidth: 0,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    color: syntax.property,
    paddingInlineEnd: space.sm,
  },
  errorName: {
    color: colors.danger,
  },
  text: {
    flexGrow: 1,
    flexBasis: 0,
    minWidth: 0,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    color: syntax.string,
    paddingInlineEnd: space.sm,
    whiteSpace: 'pre',
  },
  range: {
    flexShrink: 0,
    marginInlineStart: 'auto',
    paddingInlineStart: space.md,
    color: colors.textFaint,
  },
  badge: {
    flexShrink: 0,
    alignSelf: 'center',
    marginInline: space.xs,
    lineHeight: lineHeights.badge,
    paddingInline: space.xxs,
    borderRadius: radii.sm,
    fontSize: fontSizes.xxs,
    backgroundColor: colors.surfaceSunken,
  },
  truncated: {
    paddingBlock: space.xs,
    paddingInline: space.sm,
    color: colors.textFaint,
  },
})
