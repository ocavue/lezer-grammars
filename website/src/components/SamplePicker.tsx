import * as stylex from '@stylexjs/stylex'
import { useEffect, useId, useRef, useState } from 'react'
import type { GrammarSample } from 'virtual:lezer-grammars'

import { sharedStyles } from '../styles/shared.ts'
import { colors } from '../tokens/colors.stylex.ts'
import { layers } from '../tokens/layers.stylex.ts'
import { media } from '../tokens/media.stylex.ts'
import { motion } from '../tokens/motion.stylex.ts'
import { radii } from '../tokens/radii.stylex.ts'
import { shadows } from '../tokens/shadows.stylex.ts'
import { spacing } from '../tokens/spacing.stylex.ts'
import { typography } from '../tokens/typography.stylex.ts'

import { CheckIcon, ChevronDownIcon } from './Icons.tsx'

interface SamplePickerProps {
  samples: readonly GrammarSample[]
  selectedSampleName: string
  onSelect: (name: string) => void
}

const styles = stylex.create({
  root: {
    position: 'relative',
    display: 'inline-flex',
  },
  trigger: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: spacing.s3,
    height: spacing.touchTarget,
    paddingInline: spacing.s5,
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
    color: colors.textPrimary,
    fontFamily: typography.fontMono,
    fontSize: typography.sizeXs,
    cursor: 'pointer',
    whiteSpace: 'nowrap',
    transitionProperty: 'background-color, border-color, transform',
    transitionDuration: {
      default: motion.durationFast,
      [media.reducedMotion]: motion.durationInstant,
    },
    transitionTimingFunction: motion.easeOut,
  },
  chevron: {
    display: 'inline-flex',
    alignItems: 'center',
    color: colors.textTertiary,
    transitionProperty: 'transform',
    transitionDuration: {
      default: motion.durationFast,
      [media.reducedMotion]: motion.durationInstant,
    },
    transitionTimingFunction: motion.easeOut,
  },
  chevronOpen: {
    transform: motion.rotateHalf,
  },
  menu: {
    position: 'absolute',
    top: `calc(100% + ${spacing.s3})`,
    left: spacing.s0,
    zIndex: layers.dropdown,
    minWidth: '188px',
    maxHeight: '260px',
    overflowY: 'auto',
    margin: spacing.s0,
    padding: spacing.s2,
    listStyle: 'none',
    borderRadius: radii.lg,
    borderWidth: spacing.borderWidth,
    borderStyle: 'solid',
    borderColor: colors.borderDefault,
    backgroundColor: colors.bgSurfaceElevated,
    boxShadow: shadows.lg,
  },
  optionButton: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.s4,
    width: '100%',
    paddingBlock: spacing.s3,
    paddingInline: spacing.s5,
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
    color: colors.textPrimary,
    fontFamily: typography.fontMono,
    fontSize: typography.sizeXs,
    textAlign: 'left',
    cursor: 'pointer',
    transitionProperty: 'background-color, color',
    transitionDuration: {
      default: motion.durationFast,
      [media.reducedMotion]: motion.durationInstant,
    },
    transitionTimingFunction: motion.easeOut,
  },
  optionSelected: {
    backgroundColor: colors.bgAccentSubtle,
    color: colors.textAccent,
    fontWeight: typography.weightSemibold,
  },
  optionLeft: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: spacing.s3,
    minWidth: spacing.s0,
  },
  errorTag: {
    paddingBlock: spacing.s0,
    paddingInline: spacing.s3,
    borderRadius: radii.xs,
    backgroundColor: colors.bgErrorSubtle,
    color: colors.textError,
    fontFamily: typography.fontSans,
    fontSize: typography.size2xs,
    fontWeight: typography.weightSemibold,
  },
  singleBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    height: spacing.touchTarget,
    paddingInline: spacing.s5,
    borderRadius: radii.md,
    borderWidth: spacing.borderWidth,
    borderStyle: 'solid',
    borderColor: colors.borderSubtle,
    backgroundColor: colors.bgSurfaceSubtle,
    color: colors.textSecondary,
    fontFamily: typography.fontMono,
    fontSize: typography.sizeXs,
    whiteSpace: 'nowrap',
  },
})

export function SamplePicker({ samples, selectedSampleName, onSelect }: SamplePickerProps) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement | null>(null)
  const triggerRef = useRef<HTMLButtonElement | null>(null)
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([])
  const listboxId = useId()

  useEffect(() => {
    if (!open) return

    const selectedIndex = Math.max(
      0,
      samples.findIndex((sample) => sample.name === selectedSampleName),
    )
    requestAnimationFrame(() => {
      optionRefs.current[selectedIndex]?.focus()
    })

    const handlePointerDown = (event: MouseEvent): void => {
      if (
        rootRef.current &&
        event.target instanceof Node &&
        !rootRef.current.contains(event.target)
      ) {
        setOpen(false)
      }
    }

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        event.preventDefault()
        setOpen(false)
        triggerRef.current?.focus()
      }
    }

    document.addEventListener('mousedown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open, samples, selectedSampleName])

  if (samples.length <= 1) {
    return <span {...stylex.props(styles.singleBadge)}>{selectedSampleName}</span>
  }

  const handleTriggerKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>): void => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      setOpen(true)
    }
  }

  const handleMenuKeyDown = (event: React.KeyboardEvent<HTMLUListElement>): void => {
    const activeIndex = optionRefs.current.findIndex((el) => el === document.activeElement)
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      const nextIndex = (activeIndex + 1) % samples.length
      optionRefs.current[nextIndex]?.focus()
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      const prevIndex = (activeIndex - 1 + samples.length) % samples.length
      optionRefs.current[prevIndex]?.focus()
    } else if (event.key === 'Home') {
      event.preventDefault()
      optionRefs.current[0]?.focus()
    } else if (event.key === 'End') {
      event.preventDefault()
      optionRefs.current[samples.length - 1]?.focus()
    } else if (event.key === 'Tab') {
      setOpen(false)
    }
  }

  return (
    <div ref={rootRef} {...stylex.props(styles.root)}>
      <button
        ref={triggerRef}
        type="button"
        {...stylex.props(styles.trigger, sharedStyles.focusRing, sharedStyles.pressable)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-label={`Sample file: ${selectedSampleName}`}
        onKeyDown={handleTriggerKeyDown}
        onClick={() => {
          setOpen((prev) => !prev)
        }}
      >
        <span>{selectedSampleName}</span>
        <span {...stylex.props(styles.chevron, open && styles.chevronOpen)}>
          <ChevronDownIcon size="sm" />
        </span>
      </button>

      {open && (
        <ul
          id={listboxId}
          role="listbox"
          aria-label="Sample files"
          {...stylex.props(styles.menu)}
          onKeyDown={handleMenuKeyDown}
        >
          {samples.map((sample, index) => {
            const isSelected = sample.name === selectedSampleName
            return (
              <li key={sample.name} role="presentation">
                <button
                  ref={(el) => {
                    optionRefs.current[index] = el
                  }}
                  type="button"
                  role="option"
                  tabIndex={-1}
                  aria-selected={isSelected}
                  {...stylex.props(
                    styles.optionButton,
                    sharedStyles.focusRing,
                    isSelected && styles.optionSelected,
                  )}
                  onClick={() => {
                    onSelect(sample.name)
                    setOpen(false)
                    triggerRef.current?.focus()
                  }}
                >
                  <span {...stylex.props(styles.optionLeft)}>
                    <span>{sample.name}</span>
                    {sample.isErrorSample && <span {...stylex.props(styles.errorTag)}>error</span>}
                  </span>
                  {isSelected && <CheckIcon size="sm" />}
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
