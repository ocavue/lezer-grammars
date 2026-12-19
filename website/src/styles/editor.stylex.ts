import * as stylex from '@stylexjs/stylex'

import { colors } from './tokens.stylex.ts'

export const editor = stylex.defineVars({
  bg: colors.surface,
  fg: colors.text,
})
