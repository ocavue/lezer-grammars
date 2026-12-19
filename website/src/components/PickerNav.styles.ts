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

const POPOVER_WIDTH = '22rem'
const SHEET_MAX_WIDTH = '36rem'
const SHEET_MAX_HEIGHT = '40rem'

export const pickerNavStyles = stylex.create({
  nav: {
    display: {
      default: 'none',
      ':popover-open': 'flex',
      [media.sidebar]: 'flex',
    },
    flexDirection: 'column',
    gap: space.sm,
    position: {
      default: 'fixed',
      [media.sidebar]: 'sticky',
    },
    positionAnchor: 'auto',
    top: {
      default: 'auto',
      [media.popover]: `calc(anchor(bottom) + ${space.sm})`,
      [media.sidebar]: `calc(${sizes.header} + ${space.lg})`,
    },
    bottom: {
      default: 0,
      [media.md]: 'auto',
    },
    insetInlineStart: {
      default: 0,
      [media.md]: 'auto',
    },
    insetInlineEnd: {
      default: 0,
      [media.popover]: 'anchor(right)',
      [media.sidebar]: 'auto',
    },
    width: {
      default: '100%',
      [media.popover]: POPOVER_WIDTH,
      [media.sidebar]: sizes.sidebar,
    },
    maxWidth: SHEET_MAX_WIDTH,
    height: {
      default: `min(${sizes.sheetMax}, ${SHEET_MAX_HEIGHT})`,
      [media.popover]: `min(60dvh, ${SHEET_MAX_HEIGHT})`,
      [media.sidebar]: `calc(100dvh - ${sizes.header} - ${space.xxl})`,
    },
    margin: {
      default: '0 auto',
      [media.md]: 0,
    },
    padding: {
      default: space.lg,
      [media.popover]: space.md,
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
      [media.popover]: radii.xl,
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
    '--picker-shift': {
      default: '100%',
      [media.md]: `calc(${space.sm} * -1)`,
    },
    opacity: {
      default: 0,
      ':popover-open': 1,
      [media.sidebar]: 1,
    },
    translate: {
      default: '0 var(--picker-shift)',
      ':popover-open': '0 0',
      [media.sidebar]: 'none',
    },
    transitionProperty: {
      default: 'opacity, translate, display, overlay',
      [media.sidebar]: 'none',
    },
    transitionDuration: 'var(--reveal-out)',
    transitionTimingFunction: 'var(--reveal-ease)',
    transitionBehavior: 'allow-discrete',
    '@starting-style': {
      opacity: {
        default: null,
        ':popover-open': 0,
      },
      translate: {
        default: null,
        ':popover-open': '0 var(--picker-shift)',
      },
    },
    '::backdrop': {
      backgroundColor: { default: colors.overlay, [media.md]: 'transparent' },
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
      [media.md]: 'none',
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
