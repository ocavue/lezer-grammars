import * as stylex from '@stylexjs/stylex'

import { colors, sizes } from './tokens.stylex.ts'

export function getClassName(...styles: stylex.StyleXStyles[]): string {
  return stylex.props(...styles).className ?? ''
}

export const focus = stylex.create({
  outer: {
    outlineStyle: {
      default: 'none',
      ':focus-visible': 'solid',
    },
    outlineWidth: sizes.ring,
    outlineColor: colors.accent,
    outlineOffset: sizes.ring,
  },
  inset: {
    outlineStyle: {
      default: 'none',
      ':focus-visible': 'solid',
    },
    outlineWidth: sizes.ring,
    outlineColor: colors.accent,
    outlineOffset: `calc(${sizes.ring} * -1)`,
  },
})

export const a11y = stylex.create({
  visuallyHidden: {
    position: 'absolute',
    width: sizes.hairline,
    height: sizes.hairline,
    margin: `calc(${sizes.hairline} * -1)`,
    padding: 0,
    overflow: 'hidden',
    clipPath: 'inset(50%)',
    whiteSpace: 'nowrap',
    borderWidth: 0,
  },
})
