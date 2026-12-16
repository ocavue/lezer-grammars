import * as stylex from '@stylexjs/stylex'

import { media } from '../styles/media.stylex.ts'
import {
  colors,
  fonts,
  fontSizes,
  fontWeights,
  motion,
  radii,
  sizes,
  space,
} from '../styles/tokens.stylex.ts'

export const toolbarStyles = stylex.create({
  button: {
    display: 'inline-flex',
    alignItems: 'center',
    flexShrink: 0,
    gap: space.xs,
    height: sizes.control,
    paddingInline: space.sm,
    borderWidth: 0,
    borderRadius: radii.md,
    backgroundColor: {
      default: 'transparent',
      ':hover:not(:disabled)': { default: null, [media.hover]: colors.surfaceSunkenHover },
    },
    color: { default: colors.textMuted, ':disabled': colors.textFaint },
    fontFamily: fonts.mono,
    fontSize: fontSizes.xs,
    fontWeight: fontWeights.medium,
    whiteSpace: 'nowrap',
    cursor: { default: 'pointer', ':disabled': 'default' },
    transitionProperty: 'background-color, color',
    transitionDuration: motion.fast,
  },
  sample: {
    flexShrink: 1,
    fieldSizing: 'content',
    minWidth: 0,
    paddingInline: space.xs,
    marginInlineStart: `calc(${space.xs} * -1)`,
    marginInlineEnd: 'auto',
  },
  errors: {
    display: { default: 'inline-flex', ':is([hidden])': 'none' },
    backgroundColor: colors.dangerSoft,
    color: colors.danger,
  },
  reset: {
    paddingInline: space.md,
    color: { default: colors.text, ':disabled': colors.textFaint },
    fontFamily: fonts.sans,
    fontSize: fontSizes.sm,
  },
  resetLabel: {
    display: { default: 'none', [media.md]: 'inline' },
  },
  stat: {
    fontFamily: fonts.mono,
    fontSize: fontSizes.xs,
    color: colors.textMuted,
    fontVariantNumeric: 'tabular-nums',
    whiteSpace: 'nowrap',
  },
  part: {
    display: 'contents',
  },
})
