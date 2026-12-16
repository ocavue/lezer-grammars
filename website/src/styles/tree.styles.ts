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
  root: {
    display: 'block',
  },
  list: {
    margin: 0,
    padding: 0,
    listStyle: 'none',
    fontFamily: fonts.mono,
    fontSize: fontSizes.xs,
    lineHeight: lineHeights.code,
  },
  row: {
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr) auto',
    columnGap: space.md,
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
      ':hover:not([aria-current])': colors.surfaceHover,
      ':is([aria-current])': colors.accentSoft,
    },
    font: 'inherit',
    textAlign: 'start',
    cursor: 'pointer',
    transitionProperty: 'background-color',
    transitionDuration: motion.fast,
  },
  main: {
    display: 'flex',
    alignItems: 'stretch',
    minWidth: 0,
    overflow: 'hidden',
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
  pathItem: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: space.xxs,
    color: syntax.property,
  },
  pathSeparator: {
    color: colors.textFaint,
  },
  pathButton: {
    minHeight: { default: 'auto', [media.coarse]: sizes.touchTarget },
    paddingBlock: space.xxs,
    paddingInline: space.xs,
    borderWidth: 0,
    borderRadius: radii.sm,
    backgroundColor: {
      default: 'transparent',
      ':hover': colors.surfaceHover,
    },
    color: 'inherit',
    font: 'inherit',
    cursor: 'pointer',
  },
  truncated: {
    paddingBlock: space.xs,
    paddingInline: space.sm,
    color: colors.textFaint,
  },
})
