import * as stylex from '@stylexjs/stylex'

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
} from '../styles/tokens.stylex.ts'

export const treeStyles = stylex.create({
  list: {
    margin: space.none,
    padding: space.none,
    listStyle: 'none',
    fontFamily: fonts.mono,
    fontSize: fontSizes.xs,
    lineHeight: lineHeights.code,
  },
  row: {
    display: 'flex',
    alignItems: 'stretch',
    width: '100%',
    minWidth: 'max-content',
    paddingBlock: space.none,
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
    outlineOffset: `calc(${sizes.ring} * -1)`,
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
    color: syntax.property,
    paddingInlineEnd: space.sm,
  },
  errorName: {
    color: colors.danger,
  },
  text: {
    color: syntax.string,
    paddingInlineEnd: space.sm,
    whiteSpace: 'pre',
  },
  range: {
    marginInlineStart: 'auto',
    paddingInlineStart: space.md,
    color: colors.textFaint,
  },
})
