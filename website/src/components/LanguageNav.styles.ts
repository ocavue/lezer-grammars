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
    overflow: 'visible',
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
    margin: 0,
    padding: {
      default: space.lg,
      [media.lg]: 0,
    },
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
    opacity: {
      default: 1,
      '@starting-style': 0,
    },
    translate: {
      default: 0,
      ':not(:popover-open)': `0 ${space.xxl}`,
      '@starting-style': `0 ${space.xxl}`,
      [media.lg]: 0,
    },
    transitionProperty: 'opacity, translate, display, overlay',
    transitionDuration: {
      default: motion.instant,
      ':popover-open': motion.normal,
      [media.lg]: motion.normal,
    },
    transitionTimingFunction: motion.ease,
    transitionBehavior: 'allow-discrete',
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
    flexGrow: 1,
    height: sizes.control,
    borderRadius: radii.md,
  },
  searchInput: {
    fontSize: {
      default: fontSizes.md,
      [media.lg]: fontSizes.sm,
    },
  },
  kbd: {
    display: {
      default: 'none',
      [media.lg]: 'inline-grid',
    },
  },
  close: {
    display: {
      default: 'inline-grid',
      [media.lg]: 'none',
    },
  },
  list: {
    display: 'flex',
    flexDirection: 'column',
    gap: space.xxs,
    margin: 0,
    paddingBlock: space.xxs,
    paddingInline: 0,
    overflowX: 'hidden',
    overflowY: 'auto',
    overscrollBehavior: {
      default: 'contain',
      [media.lg]: 'auto',
    },
    scrollbarGutter: 'stable',
    scrollbarWidth: 'thin',
    scrollbarColor: `${colors.border} transparent`,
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
    margin: 0,
    paddingInline: space.md,
    color: colors.textMuted,
    fontSize: fontSizes.sm,
  },
  request: {
    display: 'flex',
    alignItems: 'center',
    gap: space.sm,
    flexShrink: 0,
    minHeight: sizes.control,
    paddingInline: space.md,
    borderTopWidth: sizes.hairline,
    borderTopStyle: 'solid',
    borderTopColor: colors.border,
    color: {
      default: colors.textMuted,
      ':hover': colors.accent,
    },
    fontSize: fontSizes.sm,
    textDecorationLine: 'none',
  },
})
