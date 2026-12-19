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
    maxWidth: `calc(${sizes.content} + ${sizes.sidebar})`,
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
    justifyContent: 'center',
    width: '100%',
    height: '100%',
    maxWidth: 'none',
    maxHeight: 'none',
    margin: 0,
    padding: space.page,
    borderWidth: 0,
    backgroundColor: colors.headerBg,
    backgroundImage: effects.glow,
    backdropFilter: 'saturate(1.6) blur(28px)',
    color: colors.text,
    clipPath: {
      default: `circle(0 at calc(100% - ${space.page} - ${sizes.control} / 2) calc(${sizes.header} / 2))`,
      ':popover-open': `circle(150vmax at calc(100% - ${space.page} - ${sizes.control} / 2) calc(${sizes.header} / 2))`,
    },
    transitionProperty: 'clip-path, display, overlay',
    transitionDuration: { default: '520ms', [media.reducedMotion]: '0ms' },
    transitionTimingFunction: motion.ease,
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
    transitionDuration: { default: '420ms', [media.reducedMotion]: '0ms' },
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
    fontSize: 'clamp(2rem, 11vw, 3.5rem)',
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
