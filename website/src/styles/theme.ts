import * as stylex from '@stylexjs/stylex'

const schemes = stylex.create({
  system: { colorScheme: 'light dark' },
  light: { colorScheme: 'light' },
  dark: { colorScheme: 'dark' },
})

export type Theme = keyof typeof schemes

export const THEME_CLASSES: Record<Theme, string> = {
  system: stylex.props(schemes.system).className ?? '',
  light: stylex.props(schemes.light).className ?? '',
  dark: stylex.props(schemes.dark).className ?? '',
}
