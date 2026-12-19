import * as stylex from '@stylexjs/stylex'

import { media } from '../media.stylex.ts'
import {
  colors,
  effects,
  fonts,
  fontSizes,
  fontWeights,
  letterSpacings,
  lineHeights,
  motion,
  radii,
  shadows,
  sizes,
  space,
} from '../tokens.stylex.ts'

const section = {
  width: '100%',
  maxWidth: sizes.content,
  marginInline: 'auto',
  paddingInline: space.page,
} as const

export const homeStyles = stylex.create({
  hero: {
    backgroundImage: effects.glow,
  },
  heroInner: {
    ...section,
    display: 'grid',
    gridTemplateColumns: {
      default: 'minmax(0, 1fr)',
      [media.lg]: 'minmax(0, 1.15fr) minmax(0, 1fr)',
    },
    alignItems: 'center',
    gap: {
      default: space.xxl,
      [media.lg]: space.xxxl,
    },
    paddingBlock: {
      default: space.xxxl,
      [media.lg]: space.huge,
    },
  },
  heroText: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: space.xl,
  },
  title: {
    margin: 0,
    fontSize: fontSizes.display,
    fontWeight: fontWeights.bold,
    letterSpacing: letterSpacings.tight,
    lineHeight: lineHeights.tight,
    textWrap: 'balance',
  },
  titleAccent: {
    color: colors.accent,
  },
  lead: {
    maxWidth: sizes.prose,
    margin: 0,
    color: colors.textMuted,
    fontSize: fontSizes.lg,
    textWrap: 'pretty',
  },
  actions: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: space.md,
  },
  primary: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: space.sm,
    height: sizes.controlLarge,
    paddingInline: space.xl,
    borderRadius: radii.full,
    backgroundColor: {
      default: colors.accent,
      ':hover': colors.accentHover,
    },
    color: colors.accentText,
    fontWeight: fontWeights.semibold,
    textDecorationLine: 'none',
    boxShadow: shadows.md,
    transitionProperty: 'background-color, transform',
    transitionDuration: motion.fast,
    transform: {
      default: 'none',
      ':hover': effects.lift,
    },
  },
  install: {
    minWidth: 0,
  },
  figure: {
    display: 'grid',
    gridTemplateColumns: {
      default: 'minmax(0, 1fr)',
      [media.md]: 'auto auto minmax(0, 1fr)',
    },
    alignItems: 'stretch',
    gap: space.md,
    margin: 0,
    padding: space.md,
    borderWidth: sizes.hairline,
    borderStyle: 'solid',
    borderColor: colors.border,
    borderRadius: radii.xl,
    backgroundColor: colors.surfaceSunken,
    boxShadow: shadows.lg,
  },
  figurePane: {
    overflowX: 'auto',
    display: 'flex',
    flexDirection: 'column',
    gap: space.sm,
    minWidth: 0,
    padding: space.lg,
    borderRadius: radii.lg,
    backgroundColor: colors.surface,
    boxShadow: shadows.sm,
  },
  figureLabel: {
    margin: 0,
    color: colors.textMuted,
    fontFamily: fonts.mono,
    fontSize: fontSizes.xs,
    letterSpacing: letterSpacings.wide,
    textTransform: 'uppercase',
  },
  figureArrow: {
    display: 'grid',
    placeItems: 'center',
    color: colors.accent,
    pointerEvents: 'none',
    transform: {
      default: 'rotate(90deg)',
      [media.md]: 'none',
    },
  },
})
