import * as stylex from '@stylexjs/stylex'

import { scrollFade } from './scroll-fade.stylex.ts'
import { space } from './tokens.stylex.ts'

const fadeStart = stylex.keyframes({
  to: { [scrollFade.start]: space.xxl },
})

const fadeEnd = stylex.keyframes({
  from: { [scrollFade.end]: space.xxl },
})

export const scrollFadeStyles = stylex.create({
  block: {
    maskImage: `linear-gradient(to bottom, transparent, black ${scrollFade.start}, black calc(100% - ${scrollFade.end}), transparent)`,
    animationName: `${fadeStart}, ${fadeEnd}`,
    animationTimingFunction: 'linear',
    animationFillMode: 'both',
    animationTimeline: 'scroll(self)',
    animationRangeStart: `0, calc(100% - ${space.huge})`,
    animationRangeEnd: `${space.huge}, 100%`,
  },
})
