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

const REVEAL_FULL = 'circle(hypot(100vw, 100dvh) at var(--reveal-x) var(--reveal-y))'
const REVEAL_SEED = 'circle(1rem at var(--reveal-x) var(--reveal-y))'

const conceal = stylex.keyframes({
  from: { clipPath: REVEAL_FULL },
  to: { clipPath: REVEAL_SEED, opacity: 0 },
})

const rise = stylex.keyframes({
  from: { opacity: 0, translate: `0 ${space.xl}`, filter: 'blur(8px)' },
})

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
      ':is([aria-current])': colors.text,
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
      ':is([open])': 'flex',
      [media.md]: 'none',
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
    '--reveal-x': `calc(100% - ${space.page} - ${sizes.control} / 2)`,
    '--reveal-y': `calc(${sizes.header} / 2)`,
    animationName: {
      default: conceal,
      ':is([open])': 'reveal',
    },
    animationDuration: {
      default: 'var(--reveal-out)',
      ':is([open])': 'var(--reveal-in)',
    },
    animationTimingFunction: 'var(--reveal-ease)',
    animationFillMode: {
      default: 'forwards',
      ':is([open])': 'backwards',
    },
    transitionProperty: { default: 'display, overlay', [media.md]: 'none' },
    transitionDuration: 'var(--reveal-out)',
    transitionBehavior: 'allow-discrete',
  },
  menuClose: {
    position: 'fixed',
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
    animationName: rise,
    animationDuration: 'var(--reveal-in)',
    animationDelay: 'calc(var(--reveal-in) * 0.4 + var(--reveal-stagger) * var(--index))',
    animationTimingFunction: 'var(--reveal-ease)',
    animationFillMode: 'backwards',
  },
  menuLink: {
    display: 'flex',
    alignItems: 'center',
    gap: space.md,
    paddingBlock: space.sm,
    borderRadius: radii.md,
    color: {
      default: colors.text,
      ':hover': colors.accent,
      ':is([aria-current])': colors.accent,
    },
    fontSize: 'clamp(1.75rem, min(11vw, 9dvh), 3.5rem)',
    fontWeight: fontWeights.bold,
    letterSpacing: letterSpacings.tight,
    lineHeight: 1.1,
    textDecorationLine: 'none',
  },
})
