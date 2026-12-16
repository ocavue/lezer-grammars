import * as stylex from '@stylexjs/stylex'

import { media } from './media.stylex.ts'
import {
  colors,
  fonts,
  fontSizes,
  fontWeights,
  letterSpacings,
  lineHeights,
  motion,
  radii,
  sizes,
  space,
} from './tokens.stylex.ts'

export function getClassName(...styles: stylex.StyleXStyles[]): string {
  return stylex.props(...styles).className ?? ''
}

const ring = {
  outlineStyle: {
    default: 'none',
    ':focus-visible': 'solid',
  },
  outlineWidth: sizes.ring,
  outlineColor: colors.accent,
} as const

export const focus = stylex.create({
  outer: {
    ...ring,
    outlineOffset: sizes.ring,
  },
  inset: {
    ...ring,
    outlineOffset: `calc(${sizes.ring} * -1)`,
  },
  within: {
    outlineStyle: {
      default: 'none',
      ':focus-within': 'solid',
    },
    outlineWidth: sizes.ring,
    outlineColor: colors.selection,
  },
})

export const controls = stylex.create({
  iconButton: {
    display: 'inline-grid',
    placeItems: 'center',
    flexShrink: 0,
    width: sizes.control,
    height: sizes.control,
    padding: 0,
    borderWidth: 0,
    borderRadius: radii.md,
    color: {
      default: colors.textMuted,
      ':hover': colors.text,
    },
    backgroundColor: {
      default: 'transparent',
      ':hover': colors.surfaceHover,
    },
    cursor: 'pointer',
    transitionProperty: 'color, background-color',
    transitionDuration: motion.fast,
  },
})

export const search = stylex.create({
  box: {
    display: 'flex',
    alignItems: 'center',
    gap: space.sm,
    paddingInline: space.md,
    borderWidth: sizes.hairline,
    borderStyle: 'solid',
    borderColor: {
      default: colors.border,
      ':focus-within': colors.accent,
    },
    backgroundColor: colors.surface,
    color: colors.textFaint,
    transitionProperty: 'border-color',
    transitionDuration: motion.fast,
  },
  input: {
    flexGrow: 1,
    minWidth: 0,
    padding: 0,
    borderWidth: 0,
    backgroundColor: 'transparent',
    color: colors.text,
    fontFamily: fonts.sans,
    fontSize: fontSizes.md,
    outlineStyle: 'none',
    '::placeholder': {
      color: colors.textFaint,
    },
  },
  kbd: {
    display: {
      default: 'none',
      [media.hover]: 'inline-grid',
    },
    placeItems: 'center',
    minWidth: space.xl,
    paddingInline: space.xs,
    borderWidth: sizes.hairline,
    borderStyle: 'solid',
    borderColor: colors.border,
    borderRadius: radii.sm,
    fontFamily: fonts.mono,
    fontSize: fontSizes.xs,
    color: colors.textMuted,
  },
})

export const layout = stylex.create({
  contents: {
    display: 'contents',
  },
})

export const a11y = stylex.create({
  visuallyHidden: {
    position: 'absolute',
    width: sizes.hairline,
    height: sizes.hairline,
    margin: `calc(${sizes.hairline} * -1)`,
    padding: 0,
    overflow: 'hidden',
    clipPath: 'inset(50%)',
    whiteSpace: 'nowrap',
    borderWidth: 0,
  },
})

export const section = stylex.create({
  container: {
    width: '100%',
    maxWidth: sizes.content,
    marginInline: 'auto',
    paddingInline: space.page,
    paddingBlock: {
      default: space.xxxl,
      [media.lg]: space.huge,
    },
  },
  head: {
    display: 'flex',
    flexDirection: 'column',
    gap: space.sm,
    maxWidth: sizes.prose,
    marginBlockEnd: space.xxl,
  },
  eyebrow: {
    margin: 0,
    color: colors.accent,
    fontFamily: fonts.mono,
    fontSize: fontSizes.xs,
    fontWeight: fontWeights.semibold,
    letterSpacing: letterSpacings.wide,
    textTransform: 'uppercase',
  },
  title: {
    margin: 0,
    fontSize: fontSizes.xxl,
    fontWeight: fontWeights.bold,
    letterSpacing: letterSpacings.tight,
    lineHeight: lineHeights.snug,
    textWrap: 'balance',
  },
  lead: {
    margin: 0,
    color: colors.textMuted,
    textWrap: 'pretty',
  },
  inlineCode: {
    paddingInline: space.xs,
    borderRadius: radii.sm,
    backgroundColor: colors.surfaceSunken,
    fontFamily: fonts.mono,
    fontSize: fontSizes.sm,
  },
})
