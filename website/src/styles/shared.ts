import * as stylex from '@stylexjs/stylex'

import { colors } from '../tokens/colors.stylex.ts'
import { media } from '../tokens/media.stylex.ts'
import { motion } from '../tokens/motion.stylex.ts'
import { radii } from '../tokens/radii.stylex.ts'
import { spacing } from '../tokens/spacing.stylex.ts'
import { typography } from '../tokens/typography.stylex.ts'

export const sharedStyles = stylex.create({
  sectionContainer: {
    width: '100%',
    maxWidth: spacing.containerMax,
    marginInline: 'auto',
    paddingInline: {
      default: spacing.s12,
      [media.mobile]: spacing.s8,
    },
  },
  anchorTarget: {
    scrollMarginTop: `calc(${spacing.navHeight} + ${spacing.s6})`,
  },
  eyebrow: {
    display: 'inline-block',
    fontSize: typography.sizeXs,
    fontWeight: typography.weightSemibold,
    letterSpacing: typography.trackingWide,
    textTransform: 'uppercase',
    color: colors.textAccent,
  },
  sectionHeading: {
    margin: spacing.s0,
    fontFamily: typography.fontDisplay,
    fontSize: typography.sizeSection,
    fontWeight: typography.weightBold,
    letterSpacing: typography.trackingTight,
    lineHeight: typography.leadingTight,
    color: colors.textPrimary,
  },
  sectionSubtitle: {
    margin: spacing.s0,
    fontSize: typography.sizeBase,
    lineHeight: typography.leadingRelaxed,
    color: colors.textSecondary,
  },
  inlineCode: {
    fontFamily: typography.fontMono,
    fontSize: typography.sizeSm,
    color: colors.textPrimary,
    backgroundColor: colors.bgSurfaceSubtle,
    borderWidth: spacing.borderWidth,
    borderStyle: 'solid',
    borderColor: colors.borderSubtle,
    borderRadius: radii.xs,
    paddingBlock: spacing.s1,
    paddingInline: spacing.s3,
  },
  focusRing: {
    outlineWidth: {
      default: spacing.s0,
      ':focus-visible': spacing.borderWidthStrong,
    },
    outlineStyle: {
      default: 'none',
      ':focus-visible': 'solid',
    },
    outlineColor: {
      default: 'transparent',
      ':focus-visible': colors.accent,
    },
    outlineOffset: spacing.s1,
  },
  pressable: {
    transform: {
      default: null,
      ':active': {
        default: motion.scalePress,
        [media.reducedMotion]: 'none',
      },
    },
  },
  clearButton: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: spacing.s12,
    height: spacing.s12,
    borderRadius: radii.full,
    borderWidth: spacing.s0,
    borderStyle: 'none',
    backgroundColor: {
      default: 'transparent',
      ':hover': {
        default: null,
        [media.hoverFine]: colors.bgHover,
      },
    },
    color: {
      default: colors.textTertiary,
      ':hover': {
        default: null,
        [media.hoverFine]: colors.textPrimary,
      },
    },
    cursor: 'pointer',
    flexShrink: 0,
    padding: spacing.s0,
    outlineWidth: {
      default: spacing.s0,
      ':focus-visible': spacing.borderWidthStrong,
    },
    outlineStyle: {
      default: 'none',
      ':focus-visible': 'solid',
    },
    outlineColor: {
      default: 'transparent',
      ':focus-visible': colors.accent,
    },
    outlineOffset: spacing.s1,
  },
  hideScrollbar: {
    scrollbarWidth: 'none',
  },
  srOnly: {
    position: 'absolute',
    width: spacing.borderWidth,
    height: spacing.borderWidth,
    padding: spacing.s0,
    margin: spacing.s0,
    overflowX: 'hidden',
    overflowY: 'hidden',
    clipPath: 'inset(50%)',
    whiteSpace: 'nowrap',
    borderWidth: spacing.s0,
  },
})
