import type { LezerTheme } from '../types.ts'

import { createGithubPrimerTheme } from './_families/github-primer.ts'

export const theme: LezerTheme = /* @__PURE__ */ createGithubPrimerTheme(
  'github-dark-dimmed',
  'GitHub Dark Dimmed',
  'dark',
  {
    fg: '#adbac7',
    bg: '#22272e',
    gray: '#768390',
    red: '#f47067',
    blue: '#6cb6ff',
    lightBlue: '#96d0ff',
    orange: '#f69d50',
    purple: '#dcbdfb',
    green: '#8ddb8c',
    lightRed: '#ff938a',
  },
)
