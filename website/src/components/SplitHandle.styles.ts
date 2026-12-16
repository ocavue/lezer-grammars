import * as stylex from '@stylexjs/stylex'

import { media } from '../styles/media.stylex.ts'
import { colors, motion, radii, sizes } from '../styles/tokens.stylex.ts'

const ACTIVE = ':is(:hover, :focus-visible, [data-dragging])'

export const splitHandleStyles = stylex.create({
  handle: {
    display: { default: 'none', [media.wide]: 'grid' },
    placeItems: 'center',
    alignSelf: 'stretch',
    position: 'relative',
    cursor: 'col-resize',
    touchAction: 'none',
    color: { default: colors.border, [ACTIVE]: colors.accent },
    transitionProperty: 'color',
    transitionDuration: motion.fast,
    '::before': {
      content: '""',
      position: 'absolute',
      insetBlock: 0,
      insetInlineStart: `calc(50% - ${sizes.hairline} / 2)`,
      width: sizes.hairline,
      backgroundColor: { default: 'transparent', [ACTIVE]: 'currentColor' },
    },
    '::after': {
      content: '""',
      width: sizes.splitHandle,
      height: sizes.controlLarge,
      borderRadius: radii.full,
      backgroundColor: 'currentColor',
    },
  },
})
