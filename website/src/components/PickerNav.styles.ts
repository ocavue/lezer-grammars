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

export const pickerNavStyles = stylex.create({
  nav: {
    display: {
      default: 'none',
      ':popover-open': 'flex',
      [media.sidebar]: 'flex',
    },
    flexDirection: 'column',
    gap: space.sm,
    overflow: 'visible',
    position: {
      default: 'fixed',
      [media.sidebar]: 'sticky',
    },
    inset: {
      default: 'auto 0 0 0',
      [media.sidebar]: 'auto',
    },
    top: {
      default: 'auto',
      [media.sidebar]: `calc(${sizes.header} + ${space.lg})`,
    },
    width: {
      default: '100%',
      [media.sidebar]: sizes.sidebar,
    },
    maxWidth: {
      default: '36rem',
      [media.sidebar]: 'none',
    },
    marginBlock: 0,
    marginInline: 'auto',
    translate: {
      default: '0 100%',
      ':popover-open': '0 0',
      [media.sidebar]: 'none',
    },
    transitionProperty: 'translate, display, overlay',
    transitionDuration: motion.normal,
    transitionTimingFunction: motion.ease,
    transitionBehavior: 'allow-discrete',
    '@starting-style': {
      translate: {
        default: null,
        ':popover-open': '0 100%',
      },
    },
    height: {
      default: `min(${sizes.sheetMax}, 40rem)`,
      [media.sidebar]: `calc(100dvh - ${sizes.header} - ${space.xxl})`,
    },
    maxHeight: {
      default: sizes.sheetMax,
      [media.sidebar]: 'none',
    },
    padding: {
      default: space.lg,
      [media.sidebar]: 0,
    },
    borderWidth: {
      default: sizes.hairline,
      [media.sidebar]: 0,
    },
    borderStyle: 'solid',
    borderColor: colors.border,
    borderRadius: {
      default: `${radii.xl} ${radii.xl} 0 0`,
      [media.sidebar]: 0,
    },
    backgroundColor: {
      default: colors.surface,
      [media.sidebar]: 'transparent',
    },
    color: colors.text,
    boxShadow: {
      default: shadows.lg,
      [media.sidebar]: 'none',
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
    flexGrow: 1,
    height: sizes.control,
    borderRadius: radii.md,
  },
  searchInput: {
    fontSize: {
      default: fontSizes.md,
      [media.sidebar]: fontSizes.sm,
    },
  },
  kbd: {
    display: {
      default: 'none',
      [media.sidebar]: 'inline-grid',
    },
  },
  close: {
    display: {
      default: 'inline-grid',
      [media.sidebar]: 'none',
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
      [media.sidebar]: 'auto',
    },
    scrollbarGutter: 'stable',
    scrollbarWidth: 'thin',
    scrollbarColor: `${colors.border} transparent`,
    listStyle: 'none',
  },
  item: {
    display: 'flex',
    alignItems: 'center',
    gap: space.sm,
    minHeight: {
      default: sizes.controlLarge,
      [media.sidebar]: sizes.control,
    },
    paddingInline: space.md,
    borderRadius: radii.md,
    color: {
      default: colors.textMuted,
      ':hover:not([aria-current])': colors.text,
      ':is([aria-current])': colors.accent,
    },
    backgroundColor: {
      default: 'transparent',
      ':hover:not([aria-current])': colors.surfaceHover,
      ':is([aria-current])': colors.accentSoft,
    },
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.medium,
    textDecorationLine: 'none',
    transitionProperty: 'color, background-color',
    transitionDuration: motion.fast,
  },
  swatch: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    gap: space.xxs,
    width: `calc(${space.xxl} + ${space.xs})`,
    height: `calc(${space.lg} + ${space.xs})`,
    borderWidth: sizes.hairline,
    borderStyle: 'solid',
    borderColor: colors.border,
    borderRadius: radii.sm,
  },
  dot: {
    width: space.sm,
    height: space.sm,
    borderRadius: radii.full,
  },
  name: {
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  hint: {
    marginInlineStart: 'auto',
    flexShrink: 0,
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
})
