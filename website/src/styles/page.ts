import * as stylex from '@stylexjs/stylex'

import { colors } from '../tokens/colors.stylex.ts'
import { spacing } from '../tokens/spacing.stylex.ts'
import {
  darkColorTheme,
  darkShadowTheme,
  lightColorTheme,
  lightShadowTheme,
} from '../tokens/themes.stylex.ts'
import { typography } from '../tokens/typography.stylex.ts'

const REDUCED_MOTION = '@media (prefers-reduced-motion: reduce)'

const pageStyles = stylex.create({
  html: {
    height: '100%',
    scrollBehavior: {
      default: 'smooth',
      [REDUCED_MOTION]: 'auto',
    },
    backgroundColor: colors.bgCanvas,
    color: colors.textPrimary,
    fontFamily: typography.fontSans,
    WebkitFontSmoothing: 'antialiased',
    MozOsxFontSmoothing: 'grayscale',
    colorScheme: 'light dark',
  },
  body: {
    margin: spacing.s0,
    padding: spacing.s0,
    minHeight: '100%',
    backgroundColor: colors.bgCanvas,
    color: colors.textPrimary,
    fontFamily: typography.fontSans,
    lineHeight: typography.leadingNormal,
  },
})

export const htmlBaseClass = stylex.props(pageStyles.html).className ?? ''
export const bodyBaseClass = stylex.props(pageStyles.body).className ?? ''
export const lightThemeClass = stylex.props(lightColorTheme, lightShadowTheme).className ?? ''
export const darkThemeClass = stylex.props(darkColorTheme, darkShadowTheme).className ?? ''
