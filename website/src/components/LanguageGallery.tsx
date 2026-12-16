import * as stylex from '@stylexjs/stylex'
import { useMemo, useState } from 'react'
import type { GrammarMeta } from 'virtual:lezer-grammars'

import type { HighlightedLine } from '../editor/static-highlight.ts'
import { colors } from '../tokens/colors.stylex.ts'
import { motion } from '../tokens/motion.stylex.ts'
import { radii } from '../tokens/radii.stylex.ts'
import { shadows } from '../tokens/shadows.stylex.ts'
import { spacing } from '../tokens/spacing.stylex.ts'
import { typography } from '../tokens/typography.stylex.ts'

import { HighlightedCode } from './HighlightedCode.tsx'
import { ArrowRightIcon, SearchIcon } from './Icons.tsx'

type OriginFilter = 'all' | 'custom' | 'official'

interface LanguageGalleryProps {
  grammars: readonly GrammarMeta[]
  previews: Readonly<Record<string, readonly HighlightedLine[]>>
  selectedId: string
  onSelectLanguage: (id: string) => void
}

const HOVER_FINE = '@media (hover: hover) and (pointer: fine)'
const REDUCED_MOTION = '@media (prefers-reduced-motion: reduce)'
const MOBILE = '@media (max-width: 720px)'

const styles = stylex.create({
  section: {
    width: '100%',
    maxWidth: spacing.containerMax,
    marginLeft: 'auto',
    marginRight: 'auto',
    paddingTop: spacing.s32,
    paddingBottom: spacing.s32,
    paddingLeft: spacing.s12,
    paddingRight: spacing.s12,
    [MOBILE]: {
      paddingTop: spacing.s24,
      paddingBottom: spacing.s24,
      paddingLeft: spacing.s8,
      paddingRight: spacing.s8,
    },
  },
  header: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing.s4,
    marginBottom: spacing.s14,
  },
  eyebrow: {
    fontFamily: typography.fontMono,
    fontSize: typography.size2xs,
    fontWeight: typography.weightSemibold,
    letterSpacing: typography.trackingWide,
    textTransform: 'uppercase',
    color: colors.textAccent,
  },
  headingRow: {
    display: 'flex',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing.s8,
  },
  heading: {
    margin: spacing.s0,
    fontFamily: typography.fontDisplay,
    fontSize: typography.sizeSection,
    fontWeight: typography.weightBold,
    letterSpacing: typography.trackingDisplay,
    lineHeight: typography.leadingTight,
    color: colors.textPrimary,
  },
  subtitle: {
    margin: spacing.s0,
    fontSize: typography.sizeBase,
    color: colors.textSecondary,
    lineHeight: typography.leadingRelaxed,
    maxWidth: spacing.heroMax,
  },
  controls: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing.s6,
    marginBottom: spacing.s12,
  },
  filterGroup: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: spacing.s1,
    padding: spacing.s2,
    borderRadius: radii.lg,
    backgroundColor: colors.bgSurfaceSubtle,
    borderWidth: spacing.borderWidth,
    borderStyle: 'solid',
    borderColor: colors.borderSubtle,
  },
  filterButton: {
    borderWidth: spacing.s0,
    borderRadius: radii.md,
    paddingTop: spacing.s3,
    paddingBottom: spacing.s3,
    paddingLeft: spacing.s6,
    paddingRight: spacing.s6,
    backgroundColor: 'transparent',
    color: colors.textSecondary,
    fontFamily: typography.fontSans,
    fontSize: typography.sizeXs,
    fontWeight: typography.weightMedium,
    cursor: 'pointer',
    transitionProperty: 'background-color, color, box-shadow',
    transitionDuration: {
      default: motion.durationFast,
      [REDUCED_MOTION]: motion.durationInstant,
    },
    transitionTimingFunction: motion.easeOut,
    ':hover': {
      [HOVER_FINE]: {
        color: colors.textPrimary,
      },
    },
    ':focus-visible': {
      outline: 'none',
      boxShadow: shadows.focusRing,
    },
  },
  filterButtonActive: {
    backgroundColor: colors.bgSurface,
    color: colors.textPrimary,
    fontWeight: typography.weightSemibold,
    boxShadow: shadows.xs,
  },
  searchWrap: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    flex: '1 1 auto',
    maxWidth: spacing.inspectorWidth,
    minWidth: spacing.s24,
    [MOBILE]: {
      maxWidth: '100%',
      flexBasis: '100%',
    },
  },
  searchIcon: {
    position: 'absolute',
    left: spacing.s5,
    display: 'inline-flex',
    alignItems: 'center',
    color: colors.textTertiary,
    pointerEvents: 'none',
  },
  searchInput: {
    width: '100%',
    height: spacing.ctaHeight,
    paddingTop: spacing.s0,
    paddingBottom: spacing.s0,
    paddingLeft: spacing.s16,
    paddingRight: spacing.s6,
    fontFamily: typography.fontSans,
    fontSize: typography.sizeSm,
    color: colors.textPrimary,
    backgroundColor: colors.bgSurface,
    borderWidth: spacing.borderWidth,
    borderStyle: 'solid',
    borderColor: colors.borderDefault,
    borderRadius: radii.lg,
    outline: 'none',
    transitionProperty: 'border-color, box-shadow',
    transitionDuration: {
      default: motion.durationFast,
      [REDUCED_MOTION]: motion.durationInstant,
    },
    transitionTimingFunction: motion.easeOut,
    '::placeholder': {
      color: colors.textTertiary,
    },
    ':focus': {
      borderColor: colors.borderAccent,
      boxShadow: shadows.focusRing,
    },
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: `repeat(auto-fill, minmax(${spacing.galleryCardMin}, 1fr))`,
    gap: spacing.s8,
    [MOBILE]: {
      gridTemplateColumns: '1fr',
      gap: spacing.s6,
    },
  },
  card: {
    display: 'flex',
    flexDirection: 'column',
    width: '100%',
    padding: spacing.s0,
    textAlign: 'left',
    backgroundColor: colors.bgCard,
    borderWidth: spacing.borderWidth,
    borderStyle: 'solid',
    borderColor: colors.borderSubtle,
    borderRadius: radii.xl,
    overflow: 'hidden',
    cursor: 'pointer',
    boxShadow: shadows.xs,
    transitionProperty: 'border-color, background-color, box-shadow, transform',
    transitionDuration: {
      default: motion.durationNormal,
      [REDUCED_MOTION]: motion.durationInstant,
    },
    transitionTimingFunction: motion.easeOut,
    ':hover': {
      [HOVER_FINE]: {
        backgroundColor: colors.bgCardHover,
        borderColor: colors.borderStrong,
        boxShadow: shadows.cardHover,
        transform: {
          default: motion.liftHover,
          [REDUCED_MOTION]: 'none',
        },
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
  cardActive: {
    borderColor: colors.borderAccent,
    boxShadow: shadows.cardHover,
  },
  cardHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.s4,
    paddingTop: spacing.s6,
    paddingBottom: spacing.s5,
    paddingLeft: spacing.s8,
    paddingRight: spacing.s8,
  },
  cardTitleGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: spacing.s4,
    minWidth: 0,
  },
  cardName: {
    fontFamily: typography.fontDisplay,
    fontSize: typography.sizeBase,
    fontWeight: typography.weightSemibold,
    letterSpacing: typography.trackingTight,
    color: colors.textPrimary,
    whiteSpace: 'nowrap',
  },
  extPill: {
    fontFamily: typography.fontMono,
    fontSize: typography.size2xs,
    color: colors.textTertiary,
    backgroundColor: colors.bgSurfaceSubtle,
    paddingTop: spacing.s1,
    paddingBottom: spacing.s1,
    paddingLeft: spacing.s3,
    paddingRight: spacing.s3,
    borderRadius: radii.xs,
  },
  originPill: {
    fontFamily: typography.fontMono,
    fontSize: typography.size2xs,
    color: colors.textTertiary,
    borderWidth: spacing.borderWidth,
    borderStyle: 'solid',
    borderColor: colors.borderSubtle,
    paddingTop: spacing.s1,
    paddingBottom: spacing.s1,
    paddingLeft: spacing.s3,
    paddingRight: spacing.s3,
    borderRadius: radii.full,
    whiteSpace: 'nowrap',
  },
  originPillCustom: {
    color: colors.textAccent,
    backgroundColor: colors.bgAccentSubtle,
    borderColor: colors.borderAccent,
  },
  previewBox: {
    flex: 1,
    marginLeft: spacing.s6,
    marginRight: spacing.s6,
    paddingTop: spacing.s5,
    paddingBottom: spacing.s5,
    paddingLeft: spacing.s6,
    paddingRight: spacing.s6,
    borderRadius: radii.md,
    backgroundColor: colors.bgCodeSnippet,
    borderWidth: spacing.borderWidth,
    borderStyle: 'solid',
    borderColor: colors.borderSubtle,
    overflow: 'hidden',
  },
  cardFooter: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.s4,
    paddingTop: spacing.s5,
    paddingBottom: spacing.s6,
    paddingLeft: spacing.s8,
    paddingRight: spacing.s8,
  },
  importLabel: {
    fontFamily: typography.fontMono,
    fontSize: typography.size2xs,
    color: colors.textTertiary,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  tryLabel: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: spacing.s2,
    fontSize: typography.sizeXs,
    fontWeight: typography.weightMedium,
    color: colors.textAccent,
    flexShrink: 0,
  },
  emptyState: {
    paddingTop: spacing.s20,
    paddingBottom: spacing.s20,
    textAlign: 'center',
    color: colors.textSecondary,
    fontSize: typography.sizeMd,
    backgroundColor: colors.bgSurface,
    borderWidth: spacing.borderWidth,
    borderStyle: 'solid',
    borderColor: colors.borderSubtle,
    borderRadius: radii.xl,
  },
})

export function LanguageGallery({
  grammars,
  previews,
  selectedId,
  onSelectLanguage,
}: LanguageGalleryProps) {
  const [filter, setFilter] = useState<OriginFilter>('all')
  const [query, setQuery] = useState('')

  const counts = useMemo(() => {
    let custom = 0
    let official = 0
    for (const grammar of grammars) {
      if (grammar.origin === 'custom') custom += 1
      else official += 1
    }
    return { all: grammars.length, custom, official }
  }, [grammars])

  const visible = useMemo(() => {
    const trimmed = query.trim().toLowerCase()
    return grammars.filter((grammar) => {
      if (filter !== 'all' && grammar.origin !== filter) return false
      if (!trimmed) return true
      if (grammar.name.toLowerCase().includes(trimmed)) return true
      if (grammar.id.toLowerCase().includes(trimmed)) return true
      if (grammar.packageName.toLowerCase().includes(trimmed)) return true
      if (grammar.extensions.some((ext) => ext.toLowerCase().includes(trimmed))) return true
      return false
    })
  }, [grammars, filter, query])

  return (
    <section id="languages" aria-labelledby="languages-heading" {...stylex.props(styles.section)}>
      <div {...stylex.props(styles.header)}>
        <span {...stylex.props(styles.eyebrow)}>Language Catalog</span>
        <div {...stylex.props(styles.headingRow)}>
          <h2 id="languages-heading" {...stylex.props(styles.heading)}>
            {grammars.length} grammars ready today. Growing past 100.
          </h2>
        </div>
        <p {...stylex.props(styles.subtitle)}>
          Every card below is syntax-highlighted at build time with its real Lezer parser. Click any
          language to load it into the live interactive showcase above.
        </p>
      </div>

      <div {...stylex.props(styles.controls)}>
        <div
          role="group"
          aria-label="Filter grammars by origin"
          {...stylex.props(styles.filterGroup)}
        >
          <button
            type="button"
            onClick={() => setFilter('all')}
            aria-pressed={filter === 'all'}
            {...stylex.props(styles.filterButton, filter === 'all' && styles.filterButtonActive)}
          >
            All ({counts.all})
          </button>
          <button
            type="button"
            onClick={() => setFilter('custom')}
            aria-pressed={filter === 'custom'}
            {...stylex.props(styles.filterButton, filter === 'custom' && styles.filterButtonActive)}
          >
            Custom ({counts.custom})
          </button>
          <button
            type="button"
            onClick={() => setFilter('official')}
            aria-pressed={filter === 'official'}
            {...stylex.props(
              styles.filterButton,
              filter === 'official' && styles.filterButtonActive,
            )}
          >
            Official @lezer ({counts.official})
          </button>
        </div>

        <div {...stylex.props(styles.searchWrap)}>
          <span {...stylex.props(styles.searchIcon)}>
            <SearchIcon size="sm" />
          </span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Filter languages or extensions…"
            aria-label="Filter language catalog"
            {...stylex.props(styles.searchInput)}
          />
        </div>
      </div>

      {visible.length === 0 ? (
        <div {...stylex.props(styles.emptyState)}>No grammar matches “{query}”.</div>
      ) : (
        <div {...stylex.props(styles.grid)}>
          {visible.map((grammar) => {
            const isSelected = grammar.id === selectedId
            const lines = previews[grammar.id] ?? []
            return (
              <button
                key={grammar.id}
                type="button"
                onClick={() => onSelectLanguage(grammar.id)}
                aria-current={isSelected ? 'true' : undefined}
                {...stylex.props(styles.card, isSelected && styles.cardActive)}
              >
                <div {...stylex.props(styles.cardHeader)}>
                  <div {...stylex.props(styles.cardTitleGroup)}>
                    <span {...stylex.props(styles.cardName)}>{grammar.name}</span>
                    {grammar.extensions[0] && (
                      <span {...stylex.props(styles.extPill)}>{grammar.extensions[0]}</span>
                    )}
                  </div>
                  <span
                    {...stylex.props(
                      styles.originPill,
                      grammar.origin === 'custom' && styles.originPillCustom,
                    )}
                  >
                    {grammar.origin === 'custom' ? 'Custom' : '@lezer'}
                  </span>
                </div>

                <div {...stylex.props(styles.previewBox)}>
                  <HighlightedCode lines={lines} variant="preview" />
                </div>

                <div {...stylex.props(styles.cardFooter)}>
                  <span {...stylex.props(styles.importLabel)}>{grammar.importPath}</span>
                  <span {...stylex.props(styles.tryLabel)}>
                    <span>{isSelected ? 'Active' : 'Try live'}</span>
                    <ArrowRightIcon size="sm" />
                  </span>
                </div>
              </button>
            )
          })}
        </div>
      )}
    </section>
  )
}
