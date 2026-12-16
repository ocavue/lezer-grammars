import * as stylex from '@stylexjs/stylex'

export const motion = stylex.defineVars({
  durationInstant: '0ms',
  durationFast: '120ms',
  durationNormal: '180ms',
  durationSlow: '260ms',

  easeOut: 'cubic-bezier(0.23, 1, 0.32, 1)',
  easeInOut: 'cubic-bezier(0.77, 0, 0.175, 1)',
  easeStandard: 'ease',

  scalePress: 'scale(0.97)',
  liftHover: 'translateY(-2px)',
})
