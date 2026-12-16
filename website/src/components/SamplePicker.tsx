import * as stylex from '@stylexjs/stylex'
import { useEffect, useRef, useState } from 'react'
import type { GrammarSample } from 'virtual:lezer-grammars'

import { colors } from '../tokens/colors.stylex.ts'
import { motion } from '../tokens/motion.stylex.ts'
import { radii } from '../tokens/radii.stylex.ts'
import { shadows } from '../tokens/shadows.stylex.ts'
import { spacing } from '../tokens/spacing.stylex.ts'
import { typography } from '../tokens/typography.stylex.ts'

import { CheckIcon, ChevronDownIcon } from './Icons.tsx'

interface SamplePickerProps {
  samples: readonly GrammarSample[]
  selectedName: string
  onSelect: (name: string) => void
}

const HOVER_FINE = '@media (hover: hover) and (pointer: fine)'
const REDUCED_MOTION = '@media (prefers-reduced-motion: reduce)'

const styles = stylex.create({
  root: {
    position: 'relative',
    display: 'inline-flex',
    alignItems: 'center',
  },
  trigger: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.s4,
    height: spacing.touchTarget,
    paddingTop: spacing.s0,
    paddingBottom: spacing.s0,
    paddingLeft: spacing.s5,
    paddingRight: spacing.s4,
    fontFamily: typography.fontMono,
    fontSize: typography.sizeXs,
    fontWeight: typography.weightMedium,
    color: colors.textPrimary,
    backgroundColor: colors.bgSurfaceSubtle,
    borderWidth: spacing.borderWidth,
    borderStyle: 'solid',
    borderColor: colors.borderDefault,
    borderRadius: radii.md,
    cursor: 'pointer',
    whiteSpace: 'nowrap',
    transitionProperty: 'background-color, border-color, transform',
    transitionDuration: {
      default: motion.durationFast,
      [REDUCED_MOTION]: motion.durationInstant,
    },
    transitionTimingFunction: motion.easeOut,
    ':hover': {
      [HOVER_FINE]: {
        backgroundColor: colors.bgHover,
        borderColor: colors.borderStrong,
      },
    },
    ':active': {
      transform: {
        default: motion.scalePress,
        [REDUCED_MOTION]: 'none',
      },
    },
    ':focus-visible': {
      outline: 'none',
      borderColor: colors.borderAccent,
      boxShadow: shadows.focusRing,
    },
  },
  triggerOpen: {
    borderColor: colors.borderAccent,
    backgroundColor: colors.bgSurface,
  },
  chevron: {
    display: 'inline-flex',
    alignItems: 'center',
    color: colors.textTertiary,
    transitionProperty: 'transform',
    transitionDuration: {
      default: motion.durationFast,
      [REDUCED_MOTION]: motion.durationInstant,
    },
    transitionTimingFunction: motion.easeOut,
  },
  chevronOpen: {
    transform: 'rotate(180deg)',
  },
  menu: {
    position: 'absolute',
    top: `calc(100% + ${spacing.s2})`,
    left: spacing.s0,
    zIndex: 30,
    minWidth: '100%',
    maxHeight: spacing.editorMinHeight,
    overflowY: 'auto',
    padding: spacing.s2,
    margin: spacing.s0,
    listStyle: 'none',
    backgroundColor: colors.bgSurfaceElevated,
    borderWidth: spacing.borderWidth,
    borderStyle: 'solid',
    borderColor: colors.borderDefault,
    borderRadius: radii.md,
    boxShadow: shadows.md,
    transformOrigin: 'top left',
    display: 'flex',
    flexDirection: 'column',
    gap: spacing.s1,
  },
  optionButton: {
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.s6,
    paddingTop: spacing.s3,
    paddingBottom: spacing.s3,
    paddingLeft: spacing.s4,
    paddingRight: spacing.s4,
    borderWidth: spacing.s0,
    borderRadius: radii.sm,
    backgroundColor: 'transparent',
    color: colors.textSecondary,
    fontFamily: typography.fontMono,
    fontSize: typography.sizeXs,
    textAlign: 'left',
    cursor: 'pointer',
    whiteSpace: 'nowrap',
    transitionProperty: 'background-color, color',
    transitionDuration: {
      default: motion.durationFast,
      [REDUCED_MOTION]: motion.durationInstant,
    },
    transitionTimingFunction: motion.easeOut,
    ':hover': {
      [HOVER_FINE]: {
        backgroundColor: colors.bgHover,
        color: colors.textPrimary,
      },
    },
    ':focus-visible': {
      outline: 'none',
      boxShadow: shadows.focusRing,
    },
  },
  optionActive: {
    backgroundColor: colors.bgAccentSubtle,
    color: colors.textAccent,
    fontWeight: typography.weightSemibold,
  },
  optionRight: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: spacing.s3,
    flexShrink: 0,
  },
  errorPill: {
    fontFamily: typography.fontSans,
    fontSize: typography.size2xs,
    fontWeight: typography.weightMedium,
    color: colors.textError,
    backgroundColor: colors.bgErrorSubtle,
    paddingTop: spacing.s0,
    paddingBottom: spacing.s0,
    paddingLeft: spacing.s2,
    paddingRight: spacing.s2,
    borderRadius: radii.xs,
  },
})

export function SamplePicker({ samples, selectedName, onSelect }: SamplePickerProps) {
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!open) return

    function handlePointerDown(event: PointerEvent): void {
      const target = event.target as Node | null
      if (target && containerRef.current && !containerRef.current.contains(target)) {
        setOpen(false)
      }
    }

    function handleKeyDown(event: globalThis.KeyboardEvent): void {
      if (event.key === 'Escape') {
        setOpen(false)
      }
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open])

  return (
    <div ref={containerRef} {...stylex.props(styles.root)}>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="Choose a sample file"
        onClick={() => setOpen((prev) => !prev)}
        {...stylex.props(styles.trigger, open && styles.triggerOpen)}
      >
        <span>{selectedName}</span>
        <span {...stylex.props(styles.chevron, open && styles.chevronOpen)}>
          <ChevronDownIcon size="sm" />
        </span>
      </button>

      {open && (
        <ul role="listbox" aria-label="Sample files" {...stylex.props(styles.menu)}>
          {samples.map((sample) => {
            const isSelected = sample.name === selectedName
            return (
              <li key={sample.name} role="option" aria-selected={isSelected}>
                <button
                  type="button"
                  onClick={() => {
                    onSelect(sample.name)
                    setOpen(false)
                  }}
                  {...stylex.props(styles.optionButton, isSelected && styles.optionActive)}
                >
                  <span>{sample.name}</span>
                  <span {...stylex.props(styles.optionRight)}>
                    {sample.isErrorSample && (
                      <span {...stylex.props(styles.errorPill)}>errors</span>
                    )}
                    {isSelected && <CheckIcon size="sm" />}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
