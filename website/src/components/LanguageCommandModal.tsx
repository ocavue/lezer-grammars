import * as stylex from '@stylexjs/stylex'
import { useEffect, useId, useMemo, useRef, useState } from 'react'
import type { GrammarMeta } from 'virtual:lezer-grammars'

import { getOriginLabel } from '../lib/events.ts'
import { sharedStyles } from '../styles/shared.ts'
import { colors } from '../tokens/colors.stylex.ts'
import { effects } from '../tokens/effects.stylex.ts'
import { layers } from '../tokens/layers.stylex.ts'
import { media } from '../tokens/media.stylex.ts'
import { motion } from '../tokens/motion.stylex.ts'
import { radii } from '../tokens/radii.stylex.ts'
import { shadows } from '../tokens/shadows.stylex.ts'
import { spacing } from '../tokens/spacing.stylex.ts'
import { typography } from '../tokens/typography.stylex.ts'

import { CloseIcon, SearchIcon } from './Icons.tsx'

interface LanguageCommandModalProps {
  open: boolean
  grammars: readonly GrammarMeta[]
  selectedId: string
  onSelect: (id: string) => void
  onClose: () => void
}

const styles = stylex.create({
  backdrop: {
    position: 'fixed',
    inset: spacing.s0,
    zIndex: layers.modal,
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'center',
    paddingTop: {
      default: '12vh',
      [media.mobile]: spacing.s16,
    },
    paddingInline: spacing.s8,
    backgroundColor: colors.bgBackdrop,
    backdropFilter: effects.blurSm,
    WebkitBackdropFilter: effects.blurSm,
  },
  dialog: {
    width: '100%',
    maxWidth: spacing.commandModalMax,
    borderRadius: radii.xl,
    borderWidth: spacing.borderWidth,
    borderStyle: 'solid',
    borderColor: colors.borderDefault,
    backgroundColor: colors.bgSurfaceElevated,
    boxShadow: shadows.lg,
    overflowX: 'hidden',
    overflowY: 'hidden',
  },
  inputRow: {
    display: 'flex',
    alignItems: 'center',
    gap: spacing.s5,
    paddingBlock: spacing.s6,
    paddingInline: spacing.s8,
    borderBottomWidth: spacing.borderWidth,
    borderBottomStyle: 'solid',
    borderBottomColor: colors.borderSubtle,
  },
  inputIcon: {
    color: colors.textTertiary,
    display: 'inline-flex',
    alignItems: 'center',
    flexShrink: 0,
  },
  input: {
    flexGrow: 1,
    minWidth: spacing.s0,
    borderWidth: spacing.s0,
    borderStyle: 'none',
    backgroundColor: 'transparent',
    color: colors.textPrimary,
    fontFamily: typography.fontSans,
    fontSize: typography.sizeBase,
    outline: 'none',
  },
  escBadge: {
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
    flexShrink: 0,
  },
  list: {
    maxHeight: spacing.commandListMax,
    overflowY: 'auto',
    margin: spacing.s0,
    padding: spacing.s4,
    listStyle: 'none',
  },
  optionItem: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.s5,
    width: '100%',
    paddingBlock: spacing.s5,
    paddingInline: spacing.s6,
    borderRadius: radii.md,
    backgroundColor: {
      default: 'transparent',
      ':hover': {
        default: null,
        [media.hoverFine]: colors.bgHover,
      },
    },
    color: colors.textPrimary,
    cursor: 'pointer',
    userSelect: 'none',
    transitionProperty: 'background-color',
    transitionDuration: {
      default: motion.durationFast,
      [media.reducedMotion]: motion.durationInstant,
    },
    transitionTimingFunction: motion.easeOut,
  },
  optionHighlighted: {
    backgroundColor: colors.bgAccentSubtle,
  },
  itemMain: {
    display: 'flex',
    alignItems: 'baseline',
    gap: spacing.s4,
    minWidth: spacing.s0,
  },
  itemName: {
    fontWeight: typography.weightSemibold,
    fontSize: typography.sizeMd,
    color: colors.textPrimary,
    whiteSpace: 'nowrap',
  },
  itemImport: {
    fontFamily: typography.fontMono,
    fontSize: typography.sizeXs,
    color: colors.textTertiary,
    overflowX: 'hidden',
    overflowY: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  itemRight: {
    display: 'flex',
    alignItems: 'center',
    gap: spacing.s4,
    flexShrink: 0,
  },
  itemExt: {
    fontFamily: typography.fontMono,
    fontSize: typography.size2xs,
    color: colors.textTertiary,
  },
  originBadge: {
    paddingBlock: spacing.s1,
    paddingInline: spacing.s4,
    borderRadius: radii.full,
    fontSize: typography.size2xs,
    fontWeight: typography.weightMedium,
    backgroundColor: colors.bgSurfaceSubtle,
    borderWidth: spacing.borderWidth,
    borderStyle: 'solid',
    borderColor: colors.borderDefault,
    color: colors.textSecondary,
  },
  originBadgeCustom: {
    backgroundColor: colors.bgAccentSubtle,
    borderColor: colors.borderAccent,
    color: colors.textAccent,
  },
  empty: {
    paddingBlock: spacing.s16,
    paddingInline: spacing.s8,
    textAlign: 'center',
    color: colors.textTertiary,
    fontSize: typography.sizeSm,
  },
  footer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.s4,
    paddingBlock: spacing.s4,
    paddingInline: spacing.s8,
    borderTopWidth: spacing.borderWidth,
    borderTopStyle: 'solid',
    borderTopColor: colors.borderSubtle,
    backgroundColor: colors.bgSurfaceSubtle,
    fontSize: typography.size2xs,
    color: colors.textTertiary,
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
  const [highlightedIndex, setHighlightedIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement | null>(null)
  const clearBtnRef = useRef<HTMLButtonElement | null>(null)
  const itemRefs = useRef<Array<HTMLLIElement | null>>([])
  const previousFocusRef = useRef<HTMLElement | null>(null)
  const listboxId = useId()
  const optionPrefix = useId()

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    if (!normalized) return grammars
    return grammars.filter((grammar) => {
      return (
        grammar.name.toLowerCase().includes(normalized) ||
        grammar.id.toLowerCase().includes(normalized) ||
        grammar.importPath.toLowerCase().includes(normalized) ||
        grammar.extensions.some((ext) => ext.toLowerCase().includes(normalized)) ||
        getOriginLabel(grammar).toLowerCase().includes(normalized)
      )
    })
  }, [grammars, query])

  useEffect(() => {
    if (!open) return

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    setQuery('')
    const currentIndex = grammars.findIndex((g) => g.id === selectedId)
    setHighlightedIndex(currentIndex >= 0 ? currentIndex : 0)
    requestAnimationFrame(() => {
      inputRef.current?.focus()
    })

    return () => {
      document.body.style.overflow = previousOverflow
      const toRestore = previousFocusRef.current
      previousFocusRef.current = null
      if (toRestore) {
        requestAnimationFrame(() => {
          toRestore.focus()
        })
      }
    }
  }, [open, grammars, selectedId])

  useEffect(() => {
    if (highlightedIndex >= filtered.length) {
      setHighlightedIndex(0)
    }
  }, [filtered.length, highlightedIndex])

  useEffect(() => {
    if (!open) return
    itemRefs.current[highlightedIndex]?.scrollIntoView({ block: 'nearest' })
  }, [open, highlightedIndex, filtered.length])

  if (!open) return null

  const activeGrammar = filtered[highlightedIndex]
  const activeOptionId = activeGrammar ? `${optionPrefix}-${activeGrammar.id}` : undefined

  const handleKeyDown = (event: React.KeyboardEvent): void => {
    if (event.key === 'Escape') {
      event.preventDefault()
      onClose()
      return
    }
    if (event.key === 'Tab') {
      event.preventDefault()
      if (query && clearBtnRef.current) {
        if (document.activeElement === inputRef.current) {
          clearBtnRef.current.focus()
        } else {
          inputRef.current?.focus()
        }
      } else {
        inputRef.current?.focus()
      }
      return
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      if (filtered.length > 0) {
        setHighlightedIndex((prev) => (prev + 1) % filtered.length)
      }
      return
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault()
      if (filtered.length > 0) {
        setHighlightedIndex((prev) => (prev - 1 + filtered.length) % filtered.length)
      }
      return
    }
    if (event.key === 'Enter' && document.activeElement !== clearBtnRef.current) {
      event.preventDefault()
      const target = filtered[highlightedIndex]
      if (target) {
        onSelect(target.id)
        onClose()
      }
    }
  }

  return (
    <div
      {...stylex.props(styles.backdrop)}
      role="dialog"
      aria-modal="true"
      aria-label="Switch grammar language"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose()
        }
      }}
      onKeyDown={handleKeyDown}
    >
      <div {...stylex.props(styles.dialog)}>
        <div {...stylex.props(styles.inputRow)}>
          <span {...stylex.props(styles.inputIcon)}>
            <SearchIcon size="md" />
          </span>
          <input
            ref={inputRef}
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-controls={listboxId}
            aria-autocomplete="list"
            aria-activedescendant={activeOptionId}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              setHighlightedIndex(0)
            }}
            placeholder={`Search ${grammars.length} languages…`}
            aria-label="Filter languages"
            autoComplete="off"
            spellCheck={false}
            {...stylex.props(styles.input)}
          />
          {query && (
            <button
              ref={clearBtnRef}
              type="button"
              {...stylex.props(sharedStyles.clearButton)}
              aria-label="Clear search"
              onClick={() => {
                setQuery('')
                setHighlightedIndex(0)
                inputRef.current?.focus()
              }}
            >
              <CloseIcon size="sm" />
            </button>
          )}
          <span {...stylex.props(styles.escBadge)}>ESC</span>
        </div>

        <ul
          id={listboxId}
          {...stylex.props(styles.list)}
          role="listbox"
          aria-label="Available languages"
        >
          {filtered.length === 0 ? (
            <li role="presentation" {...stylex.props(styles.empty)}>
              No languages match &ldquo;{query}&rdquo;
            </li>
          ) : (
            filtered.map((grammar, index) => {
              const isHighlighted = index === highlightedIndex
              const originLabel = getOriginLabel(grammar)
              return (
                <li
                  key={grammar.id}
                  id={`${optionPrefix}-${grammar.id}`}
                  ref={(el) => {
                    itemRefs.current[index] = el
                  }}
                  role="option"
                  aria-selected={isHighlighted}
                  {...stylex.props(styles.optionItem, isHighlighted && styles.optionHighlighted)}
                  onMouseDown={(event) => {
                    event.preventDefault()
                  }}
                  onMouseEnter={() => {
                    setHighlightedIndex(index)
                  }}
                  onClick={() => {
                    onSelect(grammar.id)
                    onClose()
                  }}
                >
                  <span {...stylex.props(styles.itemMain)}>
                    <span {...stylex.props(styles.itemName)}>{grammar.name}</span>
                    <span {...stylex.props(styles.itemImport)}>{grammar.importPath}</span>
                  </span>
                  <span {...stylex.props(styles.itemRight)}>
                    {grammar.extensions[0] && (
                      <span {...stylex.props(styles.itemExt)}>{grammar.extensions[0]}</span>
                    )}
                    <span
                      {...stylex.props(
                        styles.originBadge,
                        grammar.origin === 'custom' && styles.originBadgeCustom,
                      )}
                    >
                      {originLabel}
                    </span>
                  </span>
                </li>
              )
            })
          )}
        </ul>

        <div {...stylex.props(styles.footer)}>
          <span>
            {filtered.length} of {grammars.length} languages
          </span>
          <span>↑↓ navigate · ↵ select</span>
        </div>

        <span role="status" aria-live="polite" {...stylex.props(sharedStyles.srOnly)}>
          {filtered.length === 0
            ? 'No matching languages'
            : `${filtered.length} ${filtered.length === 1 ? 'language' : 'languages'} available`}
        </span>
      </div>
    </div>
  )
}
