import * as stylex from '@stylexjs/stylex'
import { useEffect, useState } from 'react'

import { dispatchOpenCommand, THEME_STORAGE_KEY } from '../lib/events.ts'
import { darkThemeClass, lightThemeClass } from '../styles/page.ts'
import { sharedStyles } from '../styles/shared.ts'
import { colors } from '../tokens/colors.stylex.ts'
import { media } from '../tokens/media.stylex.ts'
import { motion } from '../tokens/motion.stylex.ts'
import { radii } from '../tokens/radii.stylex.ts'
import { shadows } from '../tokens/shadows.stylex.ts'
import { spacing } from '../tokens/spacing.stylex.ts'
import { typography } from '../tokens/typography.stylex.ts'

import { MonitorIcon, MoonIcon, SearchIcon, SunIcon } from './Icons.tsx'

type ThemeMode = 'system' | 'light' | 'dark'

function applyThemeToDocument(mode: ThemeMode): void {
  const root = document.documentElement
  const lightClasses = lightThemeClass.split(' ').filter(Boolean)
  const darkClasses = darkThemeClass.split(' ').filter(Boolean)
  root.classList.remove(...lightClasses, ...darkClasses)

  if (mode === 'light') {
    root.classList.add(...lightClasses)
    root.style.colorScheme = 'light'
  } else if (mode === 'dark') {
    root.classList.add(...darkClasses)
    root.style.colorScheme = 'dark'
  } else {
    root.style.colorScheme = 'light dark'
  }
}

const styles = stylex.create({
  group: {
    display: 'flex',
    alignItems: 'center',
    gap: spacing.s4,
  },
  searchPill: {
    display: {
      default: 'inline-flex',
      [media.mobile]: 'none',
    },
    alignItems: 'center',
    gap: spacing.s4,
    height: spacing.touchTarget,
    paddingInline: spacing.s6,
    borderRadius: radii.md,
    borderWidth: spacing.borderWidth,
    borderStyle: 'solid',
    borderColor: {
      default: colors.borderDefault,
      ':hover': {
        default: null,
        [media.hoverFine]: colors.borderStrong,
      },
    },
    backgroundColor: {
      default: colors.bgSurface,
      ':hover': {
        default: null,
        [media.hoverFine]: colors.bgHover,
      },
    },
    color: colors.textSecondary,
    fontFamily: typography.fontSans,
    fontSize: typography.sizeXs,
    cursor: 'pointer',
    transitionProperty: 'background-color, border-color, color, transform',
    transitionDuration: {
      default: motion.durationFast,
      [media.reducedMotion]: motion.durationInstant,
    },
    transitionTimingFunction: motion.easeOut,
  },
  mobileSearchBtn: {
    display: {
      default: 'none',
      [media.mobile]: 'inline-flex',
    },
    alignItems: 'center',
    justifyContent: 'center',
    width: spacing.touchTarget,
    height: spacing.touchTarget,
    borderRadius: radii.md,
    borderWidth: spacing.borderWidth,
    borderStyle: 'solid',
    borderColor: {
      default: colors.borderDefault,
      ':hover': {
        default: null,
        [media.hoverFine]: colors.borderStrong,
      },
    },
    backgroundColor: {
      default: colors.bgSurface,
      ':hover': {
        default: null,
        [media.hoverFine]: colors.bgHover,
      },
    },
    color: colors.textSecondary,
    cursor: 'pointer',
    padding: spacing.s0,
    transitionProperty: 'background-color, border-color, color, transform',
    transitionDuration: {
      default: motion.durationFast,
      [media.reducedMotion]: motion.durationInstant,
    },
    transitionTimingFunction: motion.easeOut,
  },
  kbd: {
    paddingBlock: spacing.s1,
    paddingInline: spacing.s3,
    borderRadius: radii.xs,
    borderWidth: spacing.borderWidth,
    borderStyle: 'solid',
    borderColor: colors.borderDefault,
    backgroundColor: colors.bgSurfaceSubtle,
    color: colors.textTertiary,
    fontFamily: typography.fontMono,
    fontSize: typography.size2xs,
    lineHeight: typography.leadingTight,
  },
  themeSwitch: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: spacing.s1,
    padding: spacing.s2,
    height: spacing.touchTarget,
    borderRadius: radii.md,
    borderWidth: spacing.borderWidth,
    borderStyle: 'solid',
    borderColor: colors.borderDefault,
    backgroundColor: colors.bgSurfaceSubtle,
  },
  themeBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: spacing.s14,
    height: spacing.s14,
    borderRadius: radii.sm,
    borderWidth: spacing.s0,
    borderStyle: 'none',
    backgroundColor: {
      default: 'transparent',
      ':hover': {
        default: null,
        [media.hoverFine]: colors.bgHover,
      },
    },
    color: {
      default: colors.textTertiary,
      ':hover': {
        default: null,
        [media.hoverFine]: colors.textPrimary,
      },
    },
    cursor: 'pointer',
    padding: spacing.s0,
    transitionProperty: 'background-color, color, box-shadow',
    transitionDuration: {
      default: motion.durationFast,
      [media.reducedMotion]: motion.durationInstant,
    },
    transitionTimingFunction: motion.easeOut,
  },
  themeBtnActive: {
    backgroundColor: colors.bgSurface,
    color: colors.textPrimary,
    boxShadow: shadows.xs,
  },
})

export function HeaderControls() {
  const [themeMode, setThemeMode] = useState<ThemeMode | null>(null)

  useEffect(() => {
    try {
      const stored = localStorage.getItem(THEME_STORAGE_KEY)
      if (stored === 'light' || stored === 'dark' || stored === 'system') {
        setThemeMode(stored)
        return
      }
    } catch {
      // Ignore storage access restrictions
    }
    setThemeMode('system')
  }, [])

  const handleSelectTheme = (mode: ThemeMode): void => {
    setThemeMode(mode)
    applyThemeToDocument(mode)
    try {
      localStorage.setItem(THEME_STORAGE_KEY, mode)
    } catch {
      // Ignore storage write restrictions
    }
  }

  return (
    <div {...stylex.props(styles.group)}>
      <button
        type="button"
        {...stylex.props(styles.searchPill, sharedStyles.focusRing, sharedStyles.pressable)}
        onClick={() => {
          dispatchOpenCommand()
        }}
        aria-label="Search languages"
        aria-keyshortcuts="Meta+K Control+K"
      >
        <SearchIcon size="sm" />
        <span>Search</span>
        <kbd {...stylex.props(styles.kbd)}>⌘K</kbd>
      </button>

      <button
        type="button"
        {...stylex.props(styles.mobileSearchBtn, sharedStyles.focusRing, sharedStyles.pressable)}
        onClick={() => {
          dispatchOpenCommand()
        }}
        aria-label="Search languages"
        aria-keyshortcuts="Meta+K Control+K"
      >
        <SearchIcon size="sm" />
      </button>

      <div {...stylex.props(styles.themeSwitch)} role="group" aria-label="Color theme">
        <button
          type="button"
          {...stylex.props(
            styles.themeBtn,
            sharedStyles.focusRing,
            themeMode === 'light' && styles.themeBtnActive,
          )}
          aria-label="Light theme"
          aria-pressed={themeMode === 'light'}
          onClick={() => {
            handleSelectTheme('light')
          }}
        >
          <SunIcon size="sm" />
        </button>
        <button
          type="button"
          {...stylex.props(
            styles.themeBtn,
            sharedStyles.focusRing,
            themeMode === 'system' && styles.themeBtnActive,
          )}
          aria-label="System theme"
          aria-pressed={themeMode === 'system'}
          onClick={() => {
            handleSelectTheme('system')
          }}
        >
          <MonitorIcon size="sm" />
        </button>
        <button
          type="button"
          {...stylex.props(
            styles.themeBtn,
            sharedStyles.focusRing,
            themeMode === 'dark' && styles.themeBtnActive,
          )}
          aria-label="Dark theme"
          aria-pressed={themeMode === 'dark'}
          onClick={() => {
            handleSelectTheme('dark')
          }}
        >
          <MoonIcon size="sm" />
        </button>
      </div>
    </div>
  )
}
