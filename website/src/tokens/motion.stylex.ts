import * as stylex from '@stylexjs/stylex'

export const motion = stylex.defineVars({
  durationInstant: '0ms',
  durationFast: '120ms',
  durationNormal: '180ms',

  easeOut: 'cubic-bezier(0.23, 1, 0.32, 1)',

  scalePress: 'scale(0.97)',
  liftHover: 'translateY(-2px)',
  rotateQuarter: 'rotate(90deg)',
  rotateHalf: 'rotate(180deg)',
})
