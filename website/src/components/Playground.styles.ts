import * as stylex from '@stylexjs/stylex'

import { media } from '../styles/media.stylex.ts'
import {
  colors,
  fontSizes,
  fontWeights,
  layers,
  motion,
  radii,
  shadows,
  sizes,
  space,
  split,
} from '../styles/tokens.stylex.ts'

export const playgroundStyles = stylex.create({
  workbench: {
    display: 'grid',
    gridTemplateColumns: {
      default: 'minmax(0, 1fr)',
      [media.wide]: `minmax(0, 1fr) ${space.lg} clamp(${sizes.inspectorMin}, ${split.inspectorWidth}, calc(100% - ${sizes.editorPaneMin} - ${space.lg}))`,
    },
    alignItems: 'start',
    gap: { default: space.lg, [media.wide]: 0 },
  },
  pane: {
    minWidth: 0,
    maxHeight: {
      default: 'none',
      [media.wide]: `calc(100dvh - ${sizes.header} - ${space.lg} * 2)`,
    },
    overflowX: { default: 'clip', [media.wide]: 'hidden' },
    overflowY: { default: 'clip', [media.wide]: 'auto' },
    scrollbarWidth: 'thin',
    borderWidth: sizes.hairline,
    borderStyle: 'solid',
    borderColor: { default: colors.border, ':focus-within': colors.accent },
    borderRadius: radii.lg,
    backgroundColor: colors.surface,
    boxShadow: shadows.md,
    transitionProperty: 'border-color',
    transitionDuration: motion.normal,
  },
  editorPane: {
    minHeight: '60dvh',
  },
  inspector: {
    borderColor: colors.border,
    boxShadow: shadows.sm,
  },
  bar: {
    display: 'flex',
    position: 'sticky',
    top: { default: sizes.header, [media.wide]: 0 },
    zIndex: layers.sticky,
    alignItems: 'center',
    gap: space.sm,
    minHeight: sizes.controlLarge,
    margin: 0,
    paddingBlock: space.xs,
    paddingInlineStart: space.lg,
    paddingInlineEnd: space.xs,
    borderBottomWidth: sizes.hairline,
    borderBottomStyle: 'solid',
    borderBottomColor: colors.border,
    backgroundColor: colors.surfaceSunken,
  },
  heading: {
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.semibold,
  },
  tree: {
    paddingBlock: space.sm,
    paddingInline: space.xs,
  },
})
