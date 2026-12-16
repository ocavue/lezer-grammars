import * as stylex from '@stylexjs/stylex'
import { type KeyboardEvent, useEffect, useMemo, useRef, useState } from 'react'
import type { GrammarMeta } from 'virtual:lezer-grammars'

import { colors } from '../tokens/colors.stylex.ts'
import { motion } from '../tokens/motion.stylex.ts'
import { radii } from '../tokens/radii.stylex.ts'
import { shadows } from '../tokens/shadows.stylex.ts'
import { spacing } from '../tokens/spacing.stylex.ts'
import { typography } from '../tokens/typography.stylex.ts'

import { CheckIcon, CloseIcon, SearchIcon } from './Icons.tsx'

interface LanguageCommandModalProps {
  open: boolean
  grammars: readonly GrammarMeta[]
  selectedId: string
  onSelect: (id: string) => void
  onClose: () => void
}

const HOVER_FINE = '@media (hover: hover) and (pointer: fine)'
const REDUCED_MOTION = '@media (prefers-reduced-motion: reduce)'

const styles = stylex.create({
  backdrop: {
    position: 'fixed',
    inset: spacing.s0,
    zIndex: 60,
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'center',
    paddingTop: spacing.s40,
    paddingLeft: spacing.s6,
    paddingRight: spacing.s6,
    paddingBottom: spacing.s12,
    backgroundColor: colors.bgBackdrop,
    backdropFilter: 'blur(6px)',
  },
  dialog: {
    width: '100%',
    maxWidth: spacing.commandModalMax,
    maxHeight: '72dvh',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
    backgroundColor: colors.bgSurfaceElevated,
    borderWidth: spacing.borderWidth,
    borderStyle: 'solid',
    borderColor: colors.borderDefault,
    borderRadius: radii.xl,
    boxShadow: shadows.lg,
  },
  searchBar: {
    display: 'flex',
    alignItems: 'center',
    gap: spacing.s4,
    paddingTop: spacing.s5,
    paddingBottom: spacing.s5,
    paddingLeft: spacing.s8,
    paddingRight: spacing.s6,
    borderBottomWidth: spacing.borderWidth,
    borderBottomStyle: 'solid',
    borderBottomColor: colors.borderSubtle,
  },
  searchIcon: {
    color: colors.textTertiary,
    display: 'inline-flex',
    alignItems: 'center',
  },
  input: {
    flex: 1,
    minWidth: 0,
    borderWidth: spacing.s0,
    backgroundColor: 'transparent',
    color: colors.textPrimary,
    fontFamily: typography.fontSans,
    fontSize: typography.sizeBase,
    outline: 'none',
    '::placeholder': {
      color: colors.textTertiary,
    },
  },
  closeButton: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: spacing.touchTarget,
    height: spacing.touchTarget,
    borderWidth: spacing.s0,
    borderRadius: radii.md,
    backgroundColor: 'transparent',
    color: colors.textTertiary,
    cursor: 'pointer',
    transitionProperty: 'background-color, color, transform',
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
    ':active': {
      transform: {
        default: motion.scalePress,
        [REDUCED_MOTION]: 'none',
      },
    },
    ':focus-visible': {
      outline: 'none',
      boxShadow: shadows.focusRing,
    },
  },
  list: {
    flex: 1,
    minHeight: 0,
    overflowY: 'auto',
    margin: spacing.s0,
    padding: spacing.s4,
    listStyle: 'none',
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
    paddingTop: spacing.s4,
    paddingBottom: spacing.s4,
    paddingLeft: spacing.s6,
    paddingRight: spacing.s6,
    borderWidth: spacing.borderWidth,
    borderStyle: 'solid',
    borderColor: 'transparent',
    borderRadius: radii.md,
    backgroundColor: 'transparent',
    color: colors.textPrimary,
    fontFamily: typography.fontSans,
    fontSize: typography.sizeMd,
    textAlign: 'left',
    cursor: 'pointer',
    transitionProperty: 'background-color, border-color, color',
    transitionDuration: {
      default: motion.durationFast,
      [REDUCED_MOTION]: motion.durationInstant,
    },
    transitionTimingFunction: motion.easeOut,
    ':hover': {
      [HOVER_FINE]: {
        backgroundColor: colors.bgHover,
      },
    },
    ':focus-visible': {
      outline: 'none',
      boxShadow: shadows.focusRing,
    },
  },
  optionHighlighted: {
    backgroundColor: colors.bgHover,
    borderColor: colors.borderDefault,
  },
  optionSelected: {
    backgroundColor: colors.bgAccentSubtle,
    borderColor: colors.borderAccent,
  },
  optionLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: spacing.s4,
    minWidth: 0,
  },
  optionName: {
    fontWeight: typography.weightMedium,
    color: colors.textPrimary,
  },
  optionPkg: {
    fontFamily: typography.fontMono,
    fontSize: typography.sizeXs,
    color: colors.textTertiary,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  optionRight: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: spacing.s4,
    flexShrink: 0,
  },
  extBadge: {
    fontFamily: typography.fontMono,
    fontSize: typography.size2xs,
    color: colors.textSecondary,
    backgroundColor: colors.bgSurfaceSubtle,
    paddingTop: spacing.s1,
    paddingBottom: spacing.s1,
    paddingLeft: spacing.s3,
    paddingRight: spacing.s3,
    borderRadius: radii.xs,
  },
  checkIcon: {
    color: colors.textAccent,
    display: 'inline-flex',
    alignItems: 'center',
  },
  empty: {
    paddingTop: spacing.s16,
    paddingBottom: spacing.s16,
    textAlign: 'center',
    color: colors.textTertiary,
    fontSize: typography.sizeSm,
  },
  footer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: spacing.s4,
    paddingBottom: spacing.s4,
    paddingLeft: spacing.s8,
    paddingRight: spacing.s8,
    borderTopWidth: spacing.borderWidth,
    borderTopStyle: 'solid',
    borderTopColor: colors.borderSubtle,
    backgroundColor: colors.bgSurfaceSubtle,
    fontSize: typography.size2xs,
    color: colors.textTertiary,
    fontFamily: typography.fontMono,
  },
})

export function LanguageCommandModal({
  open,
  grammars,
  selectedId,
  onSelect,
  onClose,
}: LanguageCommandModalProps) {
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement | null>(null)

  const filtered = useMemo(() => {
    const trimmed = query.trim().toLowerCase()
    if (!trimmed) return grammars
    return grammars.filter((grammar) => {
      if (grammar.name.toLowerCase().includes(trimmed)) return true
      if (grammar.id.toLowerCase().includes(trimmed)) return true
      if (grammar.packageName.toLowerCase().includes(trimmed)) return true
      if (grammar.extensions.some((ext) => ext.toLowerCase().includes(trimmed))) return true
      return false
    })
  }, [grammars, query])

  useEffect(() => {
    if (!open) return
    setQuery('')
    setActiveIndex(0)
    const frame = window.requestAnimationFrame(() => {
      inputRef.current?.focus()
    })
    return () => window.cancelAnimationFrame(frame)
  }, [open])

  useEffect(() => {
    setActiveIndex(0)
  }, [query])

  if (!open) return null

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>): void {
    if (event.key === 'Escape') {
      event.preventDefault()
      onClose()
      return
    }
    if (event.key === 'ArrowDown' && filtered.length > 0) {
      event.preventDefault()
      setActiveIndex((prev) => (prev + 1) % filtered.length)
      return
    }
    if (event.key === 'ArrowUp' && filtered.length > 0) {
      event.preventDefault()
      setActiveIndex((prev) => (prev - 1 + filtered.length) % filtered.length)
      return
    }
    if (event.key === 'Enter' && filtered.length > 0) {
      event.preventDefault()
      const chosen = filtered[activeIndex] ?? filtered[0]
      if (chosen) {
        onSelect(chosen.id)
        onClose()
      }
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Choose a grammar"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose()
        }
      }}
      {...stylex.props(styles.backdrop)}
    >
      <div {...stylex.props(styles.dialog)}>
        <div {...stylex.props(styles.searchBar)}>
          <span {...stylex.props(styles.searchIcon)}>
            <SearchIcon size="md" />
          </span>
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={`Search ${grammars.length} languages by name, package, or extension…`}
            aria-label="Search languages"
            {...stylex.props(styles.input)}
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close language search"
            {...stylex.props(styles.closeButton)}
          >
            <CloseIcon size="md" />
          </button>
        </div>

        <ul role="listbox" aria-label="Matching languages" {...stylex.props(styles.list)}>
          {filtered.length === 0 ? (
            <li {...stylex.props(styles.empty)}>No grammar matches “{query}”.</li>
          ) : (
            filtered.map((grammar, index) => {
              const isSelected = grammar.id === selectedId
              const isHighlighted = index === activeIndex
              return (
                <li key={grammar.id} role="option" aria-selected={isSelected}>
                  <button
                    type="button"
                    onMouseEnter={() => setActiveIndex(index)}
                    onClick={() => {
                      onSelect(grammar.id)
                      onClose()
                    }}
                    {...stylex.props(
                      styles.optionButton,
                      isHighlighted && styles.optionHighlighted,
                      isSelected && styles.optionSelected,
                    )}
                  >
                    <span {...stylex.props(styles.optionLeft)}>
                      <span {...stylex.props(styles.optionName)}>{grammar.name}</span>
                      <span {...stylex.props(styles.optionPkg)}>{grammar.importPath}</span>
                    </span>
                    <span {...stylex.props(styles.optionRight)}>
                      {grammar.extensions[0] && (
                        <span {...stylex.props(styles.extBadge)}>{grammar.extensions[0]}</span>
                      )}
                      {isSelected && (
                        <span {...stylex.props(styles.checkIcon)}>
                          <CheckIcon size="sm" />
                        </span>
                      )}
                    </span>
                  </button>
                </li>
              )
            })
          )}
        </ul>

        <div {...stylex.props(styles.footer)}>
          <span>↑↓ navigate · ↵ select · esc close</span>
          <span>
            {filtered.length} of {grammars.length}
          </span>
        </div>
      </div>
    </div>
  )
}
