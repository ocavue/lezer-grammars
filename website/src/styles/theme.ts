import * as stylex from '@stylexjs/stylex'

import { media } from './media.stylex.ts'

export const themeStyles = stylex.create({
  root: {
    colorScheme: {
      default: 'light dark',
      ':is([data-theme="light"])': 'light',
      ':is([data-theme="dark"])': 'dark',
    },
  },
  lightIcon: {
    display: {
      default: 'block',
      [stylex.when.ancestor(':is([data-theme="dark"])')]: 'none',
      [media.dark]: {
        default: 'none',
        [stylex.when.ancestor(':is([data-theme="light"])')]: 'block',
      },
    },
  },
  darkIcon: {
    display: {
      default: 'none',
      [stylex.when.ancestor(':is([data-theme="dark"])')]: 'block',
      [media.dark]: {
        default: 'block',
        [stylex.when.ancestor(':is([data-theme="light"])')]: 'none',
      },
    },
  },
})

export const themeRoot = [themeStyles.root, stylex.defaultMarker()] as const
