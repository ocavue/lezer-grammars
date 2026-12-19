import * as stylex from '@stylexjs/stylex'

import { media } from '../styles/media.stylex.ts'
import {
  colors,
  effects,
  fonts,
  fontSizes,
  fontWeights,
  layers,
  letterSpacings,
  motion,
  radii,
  sizes,
  space,
} from '../styles/tokens.stylex.ts'

export const headerStyles = stylex.create({
  header: {
    position: 'sticky',
    top: 0,
    zIndex: layers.header,
    height: sizes.header,
    borderBottomWidth: sizes.hairline,
    borderBottomStyle: 'solid',
    borderBottomColor: colors.border,
    backgroundColor: colors.headerBg,
    backdropFilter: effects.backdrop,
  },
  inner: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
    width: '100%',
    maxWidth: sizes.content,
    height: '100%',
    marginInline: 'auto',
    paddingInline: space.page,
  },
  wide: {
    maxWidth: `calc(${sizes.content} + ${sizes.sidebar} * 2)`,
  },
  brand: {
    display: 'flex',
    alignItems: 'center',
    gap: space.sm,
    borderRadius: radii.md,
    color: colors.text,
    textDecorationLine: 'none',
    fontFamily: fonts.mono,
    fontSize: fontSizes.md,
    fontWeight: fontWeights.semibold,
    letterSpacing: letterSpacings.tight,
  },
  brandText: {
    whiteSpace: 'nowrap',
  },
  nav: {
    display: 'flex',
    alignItems: 'center',
    gap: space.xs,
  },
  link: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: space.xxs,
    height: sizes.control,
    paddingInline: {
      default: space.sm,
      [media.md]: space.md,
    },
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
    whiteSpace: 'nowrap',
    transitionProperty: 'color, background-color',
    transitionDuration: motion.fast,
  },
  hideSmall: {
    display: {
      default: 'none',
      [media.md]: 'inline-flex',
    },
  },
  hideSmallGrid: {
    display: {
      default: 'none',
      [media.md]: 'inline-grid',
    },
  },
  menuButton: {
    display: {
      default: 'inline-grid',
      [media.md]: 'none',
    },
  },
  menu: {
    position: 'fixed',
    inset: 0,
    display: {
      default: 'none',
      ':popover-open': 'flex',
    },
    flexDirection: 'column',
    justifyContent: 'safe center',
    overflowY: 'auto',
    overscrollBehavior: 'contain',
    width: '100%',
    height: '100%',
    maxWidth: 'none',
    maxHeight: 'none',
    margin: 0,
    padding: space.page,
    borderWidth: 0,
    backgroundColor: colors.canvas,
    backgroundImage: effects.glow,
    color: colors.text,
    clipPath: {
      default: `circle(0 at calc(100% - ${space.page} - ${sizes.control} / 2) calc(${sizes.header} / 2))`,
      ':popover-open': `circle(hypot(100vw, 100dvh) at calc(100% - ${space.page} - ${sizes.control} / 2) calc(${sizes.header} / 2))`,
    },
    transitionProperty: 'clip-path, display, overlay',
    transitionDuration: {
      default: motion.menuClose,
      ':popover-open': motion.menuOpen,
    },
    transitionTimingFunction: {
      default: 'ease-in',
      ':popover-open': motion.easeInOut,
    },
    transitionBehavior: 'allow-discrete',
    '@starting-style': {
      clipPath: {
        default: null,
        ':popover-open': `circle(0 at calc(100% - ${space.page} - ${sizes.control} / 2) calc(${sizes.header} / 2))`,
      },
    },
  },
  menuClose: {
    position: 'absolute',
    top: `calc((${sizes.header} - ${sizes.control}) / 2)`,
    insetInlineEnd: space.page,
  },
  menuList: {
    display: 'flex',
    flexDirection: 'column',
    gap: space.xs,
    margin: 0,
    padding: 0,
    listStyle: 'none',
  },
  menuItem: {
    opacity: {
      default: 0,
      [stylex.when.ancestor(':popover-open')]: 1,
    },
    translate: {
      default: `0 ${space.xl}`,
      [stylex.when.ancestor(':popover-open')]: '0 0',
    },
    filter: {
      default: 'blur(8px)',
      [stylex.when.ancestor(':popover-open')]: 'blur(0)',
    },
    transitionProperty: 'opacity, translate, filter',
    transitionDuration: {
      default: motion.fast,
      [stylex.when.ancestor(':popover-open')]: motion.menuItem,
    },
    transitionDelay: {
      default: '0ms',
      [stylex.when.ancestor(':popover-open')]: `calc(${motion.menuStagger} * (var(--index) + 3))`,
    },
    transitionTimingFunction: motion.ease,
    '@starting-style': {
      opacity: 0,
      translate: `0 ${space.xl}`,
      filter: 'blur(8px)',
    },
  },
  menuLink: {
    display: 'flex',
    alignItems: 'baseline',
    gap: space.md,
    paddingBlock: space.sm,
    borderRadius: radii.md,
    color: {
      default: colors.text,
      ':hover': colors.accent,
    },
    fontSize: 'clamp(1.75rem, min(11vw, 9dvh), 3.5rem)',
    fontWeight: fontWeights.bold,
    letterSpacing: letterSpacings.tight,
    lineHeight: 1.1,
    textDecorationLine: 'none',
  },
  menuIndex: {
    color: colors.accent,
    fontFamily: fonts.mono,
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.medium,
    letterSpacing: 'normal',
  },
})

export const menuRoot = [headerStyles.menu, stylex.defaultMarker()] as const
