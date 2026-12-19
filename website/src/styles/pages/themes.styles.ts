import * as stylex from '@stylexjs/stylex'

import {
  colors,
  fonts,
  fontSizes,
  fontWeights,
  letterSpacings,
  lineHeights,
  radii,
  sizes,
  space,
} from '../tokens.stylex.ts'

const CARD_COLUMNS = 'repeat(auto-fill, minmax(min(100%, 22rem), 1fr))'

export const themesStyles = stylex.create({
  page: {
    display: 'flex',
    flexDirection: 'column',
    gap: space.xl,
    width: '100%',
    maxWidth: `calc(${sizes.content} + ${space.page} * 2)`,
    marginInline: 'auto',
    paddingInline: space.page,
    paddingBlock: space.xxl,
  },
  head: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: space.md,
  },
  title: {
    margin: 0,
    fontSize: fontSizes.xxl,
    fontWeight: fontWeights.bold,
    letterSpacing: letterSpacings.tight,
  },
  text: {
    margin: 0,
    color: colors.textMuted,
  },
  pager: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: space.lg,
  },
  link: {
    color: colors.accent,
    textDecorationLine: {
      default: 'none',
      ':hover': 'underline',
    },
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: CARD_COLUMNS,
    gap: space.lg,
    margin: 0,
    padding: 0,
    listStyle: 'none',
  },
  card: {
    display: 'flex',
    flexDirection: 'column',
    gap: space.sm,
    minWidth: 0,
    color: colors.text,
    textDecorationLine: 'none',
  },
  cardHead: {
    display: 'flex',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: space.sm,
  },
  cardName: {
    fontWeight: fontWeights.semibold,
  },
  cardType: {
    color: colors.textFaint,
    fontSize: fontSizes.xs,
  },
  code: {
    margin: 0,
    padding: space.lg,
    overflowX: 'auto',
    borderWidth: sizes.hairline,
    borderStyle: 'solid',
    borderColor: colors.border,
    borderRadius: radii.lg,
    fontFamily: fonts.mono,
    fontSize: fontSizes.xs,
    lineHeight: lineHeights.code,
    tabSize: sizes.tab,
  },
  preview: {
    overflow: 'hidden',
  },
  swatches: {
    display: 'grid',
    gridTemplateColumns: CARD_COLUMNS,
    gap: space.sm,
    margin: 0,
    padding: space.lg,
    borderWidth: sizes.hairline,
    borderStyle: 'solid',
    borderColor: colors.border,
    borderRadius: radii.lg,
    listStyle: 'none',
    fontFamily: fonts.mono,
    fontSize: fontSizes.xs,
  },
  swatch: {
    display: 'grid',
    gridTemplateColumns: 'auto auto 1fr',
    alignItems: 'baseline',
    gap: space.sm,
    minWidth: 0,
  },
  swatchColor: {
    fontWeight: fontWeights.semibold,
  },
  swatchTags: {
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    opacity: 0.7,
  },
  samples: {
    display: 'grid',
    gridTemplateColumns: `repeat(auto-fill, minmax(min(100%, 34rem), 1fr))`,
    gap: space.lg,
  },
  sample: {
    display: 'flex',
    flexDirection: 'column',
    gap: space.sm,
    minWidth: 0,
  },
  heading: {
    margin: 0,
    fontSize: fontSizes.md,
    fontWeight: fontWeights.semibold,
  },
})
