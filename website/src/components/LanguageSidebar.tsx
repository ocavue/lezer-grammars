import * as stylex from '@stylexjs/stylex'
import { type KeyboardEvent, useEffect, useMemo, useRef, useState } from 'react'
import type { GrammarMeta } from 'virtual:lezer-grammars'

import { colors } from '../tokens/colors.stylex.ts'
import { motion } from '../tokens/motion.stylex.ts'
import { radii } from '../tokens/radii.stylex.ts'
import { shadows } from '../tokens/shadows.stylex.ts'
import { spacing } from '../tokens/spacing.stylex.ts'
import { typography } from '../tokens/typography.stylex.ts'

import { CloseIcon, SearchIcon } from './Icons.tsx'

interface LanguageSidebarProps {
  grammars: readonly GrammarMeta[]
  selectedId: string
  onSelect: (id: string) => void
  onCloseMobile?: () => void
  isMobileDrawer?: boolean
  searchInputRef?: React.RefObject<HTMLInputElement | null>
}

const HOVER_FINE = '@media (hover: hover) and (pointer: fine)'
const REDUCED_MOTION = '@media (prefers-reduced-motion: reduce)'

const styles = stylex.create({
  root: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    minHeight: 0,
    backgroundColor: colors.bgSurface,
    borderRightWidth: spacing.borderWidth,
    borderRightStyle: 'solid',
    borderRightColor: colors.borderSubtle,
  },
  drawerRoot: {
    borderRightWidth: spacing.s0,
    width: '100%',
    maxWidth: spacing.drawerMaxWidth,
    boxShadow: shadows.lg,
  },
  header: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing.s4,
    paddingTop: spacing.s6,
    paddingBottom: spacing.s5,
    paddingLeft: spacing.s6,
    paddingRight: spacing.s6,
    borderBottomWidth: spacing.borderWidth,
    borderBottomStyle: 'solid',
    borderBottomColor: colors.borderSubtle,
  },
  headerTop: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.s4,
  },
  sectionLabel: {
    fontSize: typography.size2xs,
    fontWeight: typography.weightSemibold,
    letterSpacing: typography.trackingWide,
    textTransform: 'uppercase',
    color: colors.textTertiary,
  },
  countPill: {
    fontSize: typography.size2xs,
    fontFamily: typography.fontMono,
    fontWeight: typography.weightMedium,
    color: colors.textSecondary,
    backgroundColor: colors.bgSurfaceSubtle,
    paddingTop: spacing.s1,
    paddingBottom: spacing.s1,
    paddingLeft: spacing.s3,
    paddingRight: spacing.s3,
    borderRadius: radii.full,
  },
  closeButton: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: spacing.touchTarget,
    height: spacing.touchTarget,
    borderWidth: spacing.s0,
    borderRadius: radii.sm,
    backgroundColor: 'transparent',
    color: colors.textSecondary,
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
  searchBox: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
  },
  searchIconWrap: {
    position: 'absolute',
    left: spacing.s5,
    display: 'inline-flex',
    alignItems: 'center',
    color: colors.textTertiary,
    pointerEvents: 'none',
  },
  searchInput: {
    boxSizing: 'border-box',
    width: '100%',
    height: spacing.touchTarget,
    paddingTop: spacing.s0,
    paddingBottom: spacing.s0,
    paddingLeft: spacing.s16,
    paddingRight: spacing.s14,
    fontFamily: typography.fontSans,
    fontSize: typography.sizeSm,
    color: colors.textPrimary,
    backgroundColor: colors.bgSurfaceSubtle,
    borderWidth: spacing.borderWidth,
    borderStyle: 'solid',
    borderColor: colors.borderSubtle,
    borderRadius: radii.md,
    outline: 'none',
    transitionProperty: 'border-color, background-color, box-shadow',
    transitionDuration: {
      default: motion.durationFast,
      [REDUCED_MOTION]: motion.durationInstant,
    },
    transitionTimingFunction: motion.easeOut,
    '::placeholder': {
      color: colors.textTertiary,
    },
    ':focus': {
      backgroundColor: colors.bgSurface,
      borderColor: colors.borderAccent,
      boxShadow: shadows.focusRing,
    },
  },
  shortcutKey: {
    position: 'absolute',
    right: spacing.s4,
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: spacing.s1,
    paddingBottom: spacing.s1,
    paddingLeft: spacing.s2,
    paddingRight: spacing.s2,
    fontFamily: typography.fontMono,
    fontSize: typography.size2xs,
    lineHeight: typography.leadingTight,
    color: colors.textTertiary,
    backgroundColor: colors.bgSurface,
    borderWidth: spacing.borderWidth,
    borderStyle: 'solid',
    borderColor: colors.borderDefault,
    borderRadius: radii.xs,
    pointerEvents: 'none',
  },
  list: {
    flex: 1,
    minHeight: 0,
    overflowY: 'auto',
    paddingTop: spacing.s4,
    paddingBottom: spacing.s6,
    paddingLeft: spacing.s4,
    paddingRight: spacing.s4,
    display: 'flex',
    flexDirection: 'column',
    gap: spacing.s1,
    listStyle: 'none',
    margin: spacing.s0,
  },
  itemButton: {
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.s4,
    paddingTop: spacing.s4,
    paddingBottom: spacing.s4,
    paddingLeft: spacing.s5,
    paddingRight: spacing.s5,
    minHeight: spacing.touchTarget,
    borderWidth: spacing.borderWidth,
    borderStyle: 'solid',
    borderColor: 'transparent',
    borderRadius: radii.md,
    backgroundColor: 'transparent',
    color: colors.textSecondary,
    fontFamily: typography.fontSans,
    fontSize: typography.sizeSm,
    fontWeight: typography.weightMedium,
    textAlign: 'left',
    cursor: 'pointer',
    transitionProperty: 'background-color, color, border-color, transform',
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
  itemButtonActive: {
    backgroundColor: colors.bgAccentSubtle,
    borderColor: colors.borderAccent,
    color: colors.textAccent,
    fontWeight: typography.weightSemibold,
    ':hover': {
      [HOVER_FINE]: {
        backgroundColor: colors.bgAccentHover,
        color: colors.textAccent,
      },
    },
  },
  itemMain: {
    display: 'flex',
    alignItems: 'center',
    gap: spacing.s4,
    minWidth: 0,
  },
  originDot: {
    width: spacing.s3,
    height: spacing.s3,
    borderRadius: radii.full,
    backgroundColor: colors.borderStrong,
    flexShrink: 0,
  },
  originDotCustom: {
    backgroundColor: colors.accent,
  },
  itemName: {
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  extTag: {
    fontFamily: typography.fontMono,
    fontSize: typography.size2xs,
    color: colors.textTertiary,
    flexShrink: 0,
  },
  extTagActive: {
    color: colors.textAccent,
  },
  emptyState: {
    paddingTop: spacing.s12,
    paddingBottom: spacing.s12,
    paddingLeft: spacing.s6,
    paddingRight: spacing.s6,
    textAlign: 'center',
    fontSize: typography.sizeSm,
    color: colors.textTertiary,
    lineHeight: typography.leadingNormal,
  },
  legend: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.s4,
    paddingTop: spacing.s4,
    paddingBottom: spacing.s4,
    paddingLeft: spacing.s6,
    paddingRight: spacing.s6,
    borderTopWidth: spacing.borderWidth,
    borderTopStyle: 'solid',
    borderTopColor: colors.borderSubtle,
    fontSize: typography.size2xs,
    color: colors.textTertiary,
  },
  legendItem: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: spacing.s3,
  },
})

export function LanguageSidebar({
  grammars,
  selectedId,
  onSelect,
  onCloseMobile,
  isMobileDrawer = false,
  searchInputRef,
}: LanguageSidebarProps) {
  const [query, setQuery] = useState('')
  const fallbackInputRef = useRef<HTMLInputElement | null>(null)
  const inputRef = searchInputRef ?? fallbackInputRef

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
    if (isMobileDrawer) {
      inputRef.current?.focus()
    }
  }, [isMobileDrawer, inputRef])

  function handleSearchKeyDown(event: KeyboardEvent<HTMLInputElement>): void {
    if (event.key === 'Escape') {
      if (query) {
        setQuery('')
      } else if (onCloseMobile) {
        onCloseMobile()
      } else {
        inputRef.current?.blur()
      }
      return
    }

    if (event.key === 'Enter' && filtered.length > 0) {
      event.preventDefault()
      onSelect(filtered[0].id)
      onCloseMobile?.()
      return
    }

    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      if (filtered.length === 0) return
      event.preventDefault()
      const currentIndex = filtered.findIndex((item) => item.id === selectedId)
      const delta = event.key === 'ArrowDown' ? 1 : -1
      const nextIndex =
        currentIndex === -1
          ? delta > 0
            ? 0
            : filtered.length - 1
          : (currentIndex + delta + filtered.length) % filtered.length
      onSelect(filtered[nextIndex].id)
    }
  }

  return (
    <aside
      aria-label="Languages"
      {...stylex.props(styles.root, isMobileDrawer && styles.drawerRoot)}
    >
      <div {...stylex.props(styles.header)}>
        <div {...stylex.props(styles.headerTop)}>
          <span {...stylex.props(styles.sectionLabel)}>Languages</span>
          <div {...stylex.props(styles.headerTop)}>
            <span {...stylex.props(styles.countPill)}>
              {filtered.length === grammars.length
                ? String(grammars.length)
                : `${filtered.length}/${grammars.length}`}
            </span>
            {isMobileDrawer && onCloseMobile && (
              <button
                type="button"
                aria-label="Close language drawer"
                onClick={onCloseMobile}
                {...stylex.props(styles.closeButton)}
              >
                <CloseIcon />
              </button>
            )}
          </div>
        </div>

        <div {...stylex.props(styles.searchBox)}>
          <span {...stylex.props(styles.searchIconWrap)}>
            <SearchIcon />
          </span>
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={handleSearchKeyDown}
            placeholder="Filter languages…"
            aria-label="Filter languages by name or extension"
            {...stylex.props(styles.searchInput)}
          />
          {!query && <kbd {...stylex.props(styles.shortcutKey)}>/</kbd>}
        </div>
      </div>

      <ul role="listbox" aria-label="Available Lezer grammars" {...stylex.props(styles.list)}>
        {filtered.length === 0 ? (
          <li {...stylex.props(styles.emptyState)}>No grammar matches “{query}”.</li>
        ) : (
          filtered.map((grammar) => {
            const isSelected = grammar.id === selectedId
            const primaryExt = grammar.extensions[0] ?? ''
            return (
              <li key={grammar.id} role="option" aria-selected={isSelected}>
                <button
                  type="button"
                  onClick={() => {
                    onSelect(grammar.id)
                    onCloseMobile?.()
                  }}
                  aria-current={isSelected ? 'true' : undefined}
                  {...stylex.props(styles.itemButton, isSelected && styles.itemButtonActive)}
                >
                  <span {...stylex.props(styles.itemMain)}>
                    <span
                      title={
                        grammar.origin === 'custom'
                          ? 'Custom Lezer grammar'
                          : `Re-exports ${grammar.upstream ?? 'official grammar'}`
                      }
                      {...stylex.props(
                        styles.originDot,
                        grammar.origin === 'custom' && styles.originDotCustom,
                      )}
                    />
                    <span {...stylex.props(styles.itemName)}>{grammar.name}</span>
                  </span>
                  {primaryExt && (
                    <span {...stylex.props(styles.extTag, isSelected && styles.extTagActive)}>
                      {primaryExt}
                    </span>
                  )}
                </button>
              </li>
            )
          })
        )}
      </ul>

      <div {...stylex.props(styles.legend)}>
        <span {...stylex.props(styles.legendItem)}>
          <span {...stylex.props(styles.originDot, styles.originDotCustom)} />
          Custom
        </span>
        <span {...stylex.props(styles.legendItem)}>
          <span {...stylex.props(styles.originDot)} />
          Official @lezer
        </span>
      </div>
    </aside>
  )
}
