import * as stylex from '@stylexjs/stylex'

import { media } from '../styles/media.stylex.ts'
import {
  colors,
  fonts,
  fontSizes,
  fontWeights,
  motion,
  radii,
  shadows,
  sizes,
  space,
} from '../styles/tokens.stylex.ts'

export const languageNavStyles = stylex.create({
  nav: {
    display: {
      default: 'none',
      ':popover-open': 'flex',
      [media.lg]: 'flex',
    },
    flexDirection: 'column',
    gap: space.sm,
    position: {
      default: 'fixed',
      [media.lg]: 'sticky',
    },
    inset: {
      default: 'auto 0 0 0',
      [media.lg]: 'auto',
    },
    top: {
      default: 'auto',
      [media.lg]: `calc(${sizes.header} + ${space.lg})`,
    },
    width: {
      default: '100%',
      [media.lg]: sizes.sidebar,
    },
    height: {
      default: 'auto',
      [media.lg]: `calc(100dvh - ${sizes.header} - ${space.xxl})`,
    },
    maxHeight: {
      default: sizes.sheetMax,
      [media.lg]: 'none',
    },
    margin: space.none,
    padding: {
      default: space.lg,
      [media.lg]: space.none,
    },
    overflow: 'hidden',
    borderWidth: {
      default: sizes.hairline,
      [media.lg]: 0,
    },
    borderStyle: 'solid',
    borderColor: colors.border,
    borderRadius: {
      default: `${radii.xl} ${radii.xl} 0 0`,
      [media.lg]: 0,
    },
    backgroundColor: {
      default: colors.surface,
      [media.lg]: 'transparent',
    },
    color: colors.text,
    boxShadow: {
      default: shadows.lg,
      [media.lg]: 'none',
    },
    '::backdrop': {
      backgroundColor: colors.overlay,
    },
  },
  head: {
    display: 'flex',
    alignItems: 'center',
    gap: space.sm,
  },
  searchBox: {
    display: 'flex',
    alignItems: 'center',
    flexGrow: 1,
    gap: space.sm,
    height: sizes.control,
    paddingInline: space.md,
    borderWidth: sizes.hairline,
    borderStyle: 'solid',
    borderColor: {
      default: colors.border,
      ':focus-within': colors.accent,
    },
    borderRadius: radii.md,
    backgroundColor: colors.surface,
    color: colors.textFaint,
    boxShadow: {
      default: 'none',
      ':focus-within': `0 0 0 ${sizes.ring} ${colors.selection}`,
    },
    transitionProperty: 'border-color, box-shadow',
    transitionDuration: motion.fast,
  },
  searchInput: {
    flexGrow: 1,
    minWidth: 0,
    padding: space.none,
    borderWidth: 0,
    backgroundColor: 'transparent',
    color: colors.text,
    fontFamily: fonts.sans,
    fontSize: {
      default: fontSizes.md,
      [media.lg]: fontSizes.sm,
    },
    outlineStyle: 'none',
    '::placeholder': {
      color: colors.textFaint,
    },
  },
  kbd: {
    display: {
      default: 'none',
      [media.lg]: 'inline-grid',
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
  close: {
    display: {
      default: 'inline-grid',
      [media.lg]: 'none',
    },
    placeItems: 'center',
    flexShrink: 0,
    width: sizes.control,
    height: sizes.control,
    padding: space.none,
    borderWidth: 0,
    borderRadius: radii.md,
    backgroundColor: {
      default: 'transparent',
      ':hover': colors.surfaceHover,
    },
    color: colors.textMuted,
    cursor: 'pointer',
  },
  list: {
    display: 'flex',
    flexDirection: 'column',
    gap: space.xxs,
    margin: space.none,
    padding: space.none,
    overflowY: 'auto',
    overscrollBehavior: 'contain',
    listStyle: 'none',
  },
  item: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
    minHeight: {
      default: sizes.controlLarge,
      [media.lg]: sizes.control,
    },
    paddingInline: space.md,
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
    transitionProperty: 'color, background-color',
    transitionDuration: motion.fast,
  },
  itemCurrent: {
    color: {
      default: colors.accent,
      ':hover': colors.accent,
    },
    backgroundColor: {
      default: colors.accentSoft,
      ':hover': colors.accentSoft,
    },
  },
  ext: {
    fontFamily: fonts.mono,
    fontSize: fontSizes.xs,
    fontWeight: fontWeights.normal,
    color: colors.textFaint,
  },
  empty: {
    margin: space.none,
    paddingInline: space.md,
    color: colors.textMuted,
    fontSize: fontSizes.sm,
  },
})
