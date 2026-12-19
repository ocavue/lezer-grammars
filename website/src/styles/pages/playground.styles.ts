import * as stylex from '@stylexjs/stylex'

import { media } from '../media.stylex.ts'
import {
  colors,
  fonts,
  fontSizes,
  fontWeights,
  radii,
  shadows,
  sizes,
  space,
} from '../tokens.stylex.ts'

export const playgroundPageStyles = stylex.create({
  shell: {
    display: 'grid',
    gridTemplateColumns: {
      default: 'minmax(0, 1fr)',
      [media.sidebar]: `${sizes.sidebar} ${sizes.sidebar} minmax(0, 1fr)`,
    },
    alignItems: 'start',
    gap: {
      default: 0,
      [media.sidebar]: space.xl,
    },
    width: '100%',
    maxWidth: sizes.wide,
    marginInline: 'auto',
    paddingBlock: {
      default: space.xl,
      [media.sidebar]: space.lg,
    },
    paddingInline: space.page,
  },
  main: {
    containerType: 'inline-size',
    display: 'flex',
    flexDirection: 'column',
    gap: space.xl,
    minWidth: 0,
    paddingBlockEnd: space.xxxl,
  },
  pickers: {
    display: {
      default: 'flex',
      [media.sidebar]: 'none',
    },
    flexWrap: 'wrap',
    gap: space.sm,
    alignSelf: { default: 'stretch', [media.md]: 'flex-start' },
  },
  pickerLabel: {
    color: colors.textMuted,
    fontWeight: fontWeights.normal,
  },
  pickerButton: {
    display: 'inline-flex',
    flexGrow: 1,
    minWidth: 0,
    alignItems: 'center',
    gap: space.sm,
    height: sizes.controlLarge,
    paddingInline: space.lg,
    borderWidth: sizes.hairline,
    borderStyle: 'solid',
    borderColor: colors.border,
    borderRadius: radii.full,
    backgroundColor: {
      default: colors.surface,
      ':hover': colors.surfaceHover,
    },
    color: colors.text,
    fontFamily: fonts.sans,
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.medium,
    boxShadow: shadows.sm,
    cursor: 'pointer',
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
