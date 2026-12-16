import * as stylex from '@stylexjs/stylex'
import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'
import { defaultGrammarId, grammars } from 'virtual:lezer-grammars'

import type { HighlightedLine } from '../editor/static-highlight.ts'
import {
  consumePendingQuickStartTab,
  copyTextToClipboard,
  getActiveLanguageFromDom,
  getOriginLabel,
  onLanguageChanged,
  onOpenQuickStart,
  scrollElementIntoView,
} from '../lib/events.ts'
import { sharedStyles } from '../styles/shared.ts'
import { colors } from '../tokens/colors.stylex.ts'
import { media } from '../tokens/media.stylex.ts'
import { motion } from '../tokens/motion.stylex.ts'
import { radii } from '../tokens/radii.stylex.ts'
import { shadows } from '../tokens/shadows.stylex.ts'
import { spacing } from '../tokens/spacing.stylex.ts'
import { typography } from '../tokens/typography.stylex.ts'

import { HighlightedCode } from './HighlightedCode.tsx'
import { CheckIcon, CopyIcon, ExternalLinkIcon, TerminalIcon } from './Icons.tsx'

export interface QuickStartSnippet {
  id: string
  label: string
  installCmd: string
  code: string
  lines: HighlightedLine[]
}

interface QuickStartIslandProps {
  snippets: readonly QuickStartSnippet[]
}

const styles = stylex.create({
  section: {
    paddingBlock: {
      default: spacing.s32,
      [media.mobile]: spacing.s24,
    },
    borderTopWidth: spacing.borderWidth,
    borderTopStyle: 'solid',
    borderTopColor: colors.borderSubtle,
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: {
      default: 'minmax(0, 1fr) minmax(0, 1.35fr)',
      [media.tablet]: 'minmax(0, 1fr)',
    },
    gap: {
      default: spacing.s16,
      [media.tablet]: spacing.s12,
    },
    alignItems: 'start',
  },
  leftCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing.s8,
  },
  headerGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing.s4,
  },
  factCard: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing.s5,
    padding: spacing.s8,
    borderRadius: radii.xl,
    backgroundColor: colors.bgCard,
    borderWidth: spacing.borderWidth,
    borderStyle: 'solid',
    borderColor: colors.borderDefault,
    boxShadow: shadows.xs,
  },
  factHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.s4,
  },
  factTitle: {
    fontFamily: typography.fontDisplay,
    fontSize: typography.sizeBase,
    fontWeight: typography.weightSemibold,
    color: colors.textPrimary,
  },
  factBadge: {
    paddingBlock: spacing.s1,
    paddingInline: spacing.s4,
    borderRadius: radii.full,
    borderWidth: spacing.borderWidth,
    borderStyle: 'solid',
    borderColor: colors.borderDefault,
    backgroundColor: colors.bgSurfaceSubtle,
    color: colors.textSecondary,
    fontSize: typography.size2xs,
    fontWeight: typography.weightMedium,
  },
  factBadgeCustom: {
    borderColor: colors.borderAccent,
    backgroundColor: colors.bgAccentSubtle,
    color: colors.textAccent,
    fontWeight: typography.weightSemibold,
  },
  factList: {
    margin: spacing.s0,
    display: 'flex',
    flexDirection: 'column',
    gap: spacing.s4,
  },
  factRow: {
    display: 'flex',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: spacing.s6,
    fontSize: typography.sizeXs,
  },
  factTerm: {
    color: colors.textTertiary,
    flexShrink: 0,
  },
  factValue: {
    margin: spacing.s0,
    fontFamily: typography.fontMono,
    color: colors.textPrimary,
    overflowX: 'hidden',
    overflowY: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  factFooter: {
    paddingTop: spacing.s4,
    borderTopWidth: spacing.borderWidth,
    borderTopStyle: 'solid',
    borderTopColor: colors.borderSubtle,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.s4,
  },
  factLink: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: spacing.s3,
    fontSize: typography.sizeXs,
    fontWeight: typography.weightMedium,
    color: colors.textAccent,
    textDecorationLine: 'none',
    borderRadius: radii.xs,
  },
  card: {
    borderRadius: radii.xl,
    borderWidth: spacing.borderWidth,
    borderStyle: 'solid',
    borderColor: colors.borderDefault,
    backgroundColor: colors.bgCard,
    boxShadow: shadows.sm,
    overflowX: 'hidden',
    overflowY: 'hidden',
  },
  tabBar: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.s4,
    paddingBlock: spacing.s4,
    paddingInline: spacing.s6,
    borderBottomWidth: spacing.borderWidth,
    borderBottomStyle: 'solid',
    borderBottomColor: colors.borderSubtle,
    backgroundColor: colors.bgSurfaceSubtle,
  },
  tabList: {
    display: 'flex',
    alignItems: 'center',
    flexWrap: 'nowrap',
    gap: spacing.s2,
    overflowX: 'auto',
    overflowY: 'hidden',
    minWidth: spacing.s0,
    flexGrow: 1,
  },
  tab: {
    paddingBlock: spacing.s3,
    paddingInline: spacing.s6,
    borderRadius: radii.md,
    borderWidth: spacing.borderWidth,
    borderStyle: 'solid',
    borderColor: 'transparent',
    backgroundColor: {
      default: 'transparent',
      ':hover': {
        default: null,
        [media.hoverFine]: colors.bgHover,
      },
    },
    color: {
      default: colors.textSecondary,
      ':hover': {
        default: null,
        [media.hoverFine]: colors.textPrimary,
      },
    },
    fontFamily: typography.fontSans,
    fontSize: typography.sizeXs,
    fontWeight: typography.weightMedium,
    whiteSpace: 'nowrap',
    cursor: 'pointer',
    flexShrink: 0,
    transitionProperty: 'background-color, color, border-color',
    transitionDuration: {
      default: motion.durationFast,
      [media.reducedMotion]: motion.durationInstant,
    },
    transitionTimingFunction: motion.easeOut,
  },
  tabActive: {
    backgroundColor: colors.bgSurface,
    borderColor: colors.borderDefault,
    color: colors.textPrimary,
    fontWeight: typography.weightSemibold,
    boxShadow: shadows.xs,
  },
  installBar: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.s4,
    paddingBlock: spacing.s5,
    paddingInline: spacing.s8,
    borderBottomWidth: spacing.borderWidth,
    borderBottomStyle: 'solid',
    borderBottomColor: colors.borderSubtle,
    backgroundColor: colors.bgSurface,
  },
  installCmdWrap: {
    display: 'flex',
    alignItems: 'center',
    gap: spacing.s4,
    minWidth: spacing.s0,
    overflowX: 'auto',
    overflowY: 'hidden',
    color: colors.textTertiary,
  },
  installCmd: {
    fontFamily: typography.fontMono,
    fontSize: typography.sizeXs,
    color: colors.textPrimary,
    whiteSpace: 'nowrap',
  },
  copyBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: spacing.s3,
    paddingBlock: spacing.s2,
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
      default: colors.bgSurfaceSubtle,
      ':hover': {
        default: null,
        [media.hoverFine]: colors.bgHover,
      },
    },
    color: colors.textSecondary,
    fontFamily: typography.fontSans,
    fontSize: typography.sizeXs,
    fontWeight: typography.weightMedium,
    cursor: 'pointer',
    flexShrink: 0,
    transitionProperty: 'background-color, border-color, color, transform',
    transitionDuration: {
      default: motion.durationFast,
      [media.reducedMotion]: motion.durationInstant,
    },
    transitionTimingFunction: motion.easeOut,
  },
  codeWrap: {
    position: 'relative',
    paddingBlock: spacing.s8,
    paddingInline: spacing.s8,
    backgroundColor: colors.bgCodeSnippet,
  },
  codeCopyPos: {
    position: 'absolute',
    top: spacing.s6,
    right: spacing.s6,
  },
})

export function QuickStartIsland({ snippets }: QuickStartIslandProps) {
  const sectionRef = useRef<HTMLElement | null>(null)
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])
  const [selectedLangId, setSelectedLangId] = useState<string>(defaultGrammarId)
  const [activeTabId, setActiveTabId] = useState<string>(snippets[0]?.id ?? 'umbrella')
  const [copiedKey, setCopiedKey] = useState<'install' | 'code' | null>(null)
  const timerRef = useRef<number | null>(null)
  const tabIdPrefix = useId()

  useEffect(() => {
    const domLang = getActiveLanguageFromDom()
    const fromUrl = new URLSearchParams(window.location.search).get('lang')
    const initialLang =
      domLang && grammars.some((item) => item.id === domLang)
        ? domLang
        : fromUrl && grammars.some((item) => item.id === fromUrl)
          ? fromUrl
          : null

    if (initialLang) {
      setSelectedLangId(initialLang)
    }

    const pendingTab = consumePendingQuickStartTab()
    if (pendingTab && snippets.some((item) => item.id === pendingTab)) {
      setActiveTabId(pendingTab)
    }

    const unsubscribeLang = onLanguageChanged((detail) => {
      if (detail.id && grammars.some((item) => item.id === detail.id)) {
        setSelectedLangId(detail.id)
      }
    })

    const unsubscribeQuickStart = onOpenQuickStart((detail) => {
      consumePendingQuickStartTab()
      if (detail.tabId && snippets.some((item) => item.id === detail.tabId)) {
        setActiveTabId(detail.tabId)
      }
      scrollElementIntoView(sectionRef.current, 'start')
    })

    return () => {
      unsubscribeLang()
      unsubscribeQuickStart()
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current)
      }
    }
  }, [snippets])

  const activeGrammar = useMemo(() => {
    return grammars.find((item) => item.id === selectedLangId) ?? grammars[0] ?? null
  }, [selectedLangId])

  const activeSnippet = useMemo(() => {
    return snippets.find((item) => item.id === activeTabId) ?? snippets[0] ?? null
  }, [snippets, activeTabId])

  const handleCopy = useCallback((kind: 'install' | 'code', text: string) => {
    void copyTextToClipboard(text).then((copied) => {
      if (!copied) return
      setCopiedKey(kind)
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current)
      }
      timerRef.current = window.setTimeout(() => {
        setCopiedKey(null)
      }, 1800)
    })
  }, [])

  if (!activeGrammar || !activeSnippet) {
    return null
  }

  const resolvedInstall = activeSnippet.installCmd.replaceAll('__LANG__', activeGrammar.id)
  const resolvedCode = activeSnippet.code.replaceAll('__LANG__', activeGrammar.id)
  const originLabel = getOriginLabel(activeGrammar)
  const panelId = `${tabIdPrefix}-panel`
  const activeTabDomId = `${tabIdPrefix}-tab-${activeSnippet.id}`

  const handleTabKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number): void => {
    let nextIndex: number | null = null
    if (event.key === 'ArrowRight') {
      nextIndex = (index + 1) % snippets.length
    } else if (event.key === 'ArrowLeft') {
      nextIndex = (index - 1 + snippets.length) % snippets.length
    } else if (event.key === 'Home') {
      nextIndex = 0
    } else if (event.key === 'End') {
      nextIndex = snippets.length - 1
    }

    if (nextIndex !== null) {
      event.preventDefault()
      const target = snippets[nextIndex]
      if (target) {
        setActiveTabId(target.id)
        tabRefs.current[nextIndex]?.focus()
      }
    }
  }

  return (
    <section
      ref={sectionRef}
      id="quickstart"
      aria-labelledby="quickstart-heading"
      {...stylex.props(styles.section, sharedStyles.anchorTarget)}
    >
      <div {...stylex.props(sharedStyles.sectionContainer)}>
        <div {...stylex.props(styles.grid)}>
          <div {...stylex.props(styles.leftCol)}>
            <div {...stylex.props(styles.headerGroup)}>
              <span {...stylex.props(sharedStyles.eyebrow)}>Quick Start</span>
              <h2 id="quickstart-heading" {...stylex.props(sharedStyles.sectionHeading)}>
                Drop in any grammar in seconds.
              </h2>
              <p {...stylex.props(sharedStyles.sectionSubtitle)}>
                Install the umbrella{' '}
                <code {...stylex.props(sharedStyles.inlineCode)}>lezer-grammars</code> package or
                pick an individual{' '}
                <code {...stylex.props(sharedStyles.inlineCode)}>@lezer-grammars/*</code> package.
                Every subpath exports the same standard Lezer{' '}
                <code {...stylex.props(sharedStyles.inlineCode)}>parser</code>.
              </p>
            </div>

            <div {...stylex.props(styles.factCard)}>
              <div {...stylex.props(styles.factHeader)}>
                <span {...stylex.props(styles.factTitle)}>{activeGrammar.name}</span>
                <span
                  {...stylex.props(
                    styles.factBadge,
                    activeGrammar.origin === 'custom' && styles.factBadgeCustom,
                  )}
                >
                  {originLabel}
                </span>
              </div>

              <dl {...stylex.props(styles.factList)}>
                <div {...stylex.props(styles.factRow)}>
                  <dt {...stylex.props(styles.factTerm)}>Umbrella subpath</dt>
                  <dd {...stylex.props(styles.factValue)}>{activeGrammar.importPath}</dd>
                </div>
                <div {...stylex.props(styles.factRow)}>
                  <dt {...stylex.props(styles.factTerm)}>Single package</dt>
                  <dd {...stylex.props(styles.factValue)}>{activeGrammar.packageName}</dd>
                </div>
                <div {...stylex.props(styles.factRow)}>
                  <dt {...stylex.props(styles.factTerm)}>Extensions</dt>
                  <dd {...stylex.props(styles.factValue)}>{activeGrammar.extensions.join(', ')}</dd>
                </div>
              </dl>

              <div {...stylex.props(styles.factFooter)}>
                <a
                  href={activeGrammar.githubPath}
                  target="_blank"
                  rel="noopener noreferrer"
                  {...stylex.props(styles.factLink, sharedStyles.focusRing)}
                >
                  <span>Inspect grammar source</span>
                  <ExternalLinkIcon size="sm" />
                </a>
              </div>
            </div>
          </div>

          <div {...stylex.props(styles.card)}>
            <div {...stylex.props(styles.tabBar)}>
              <div
                {...stylex.props(styles.tabList, sharedStyles.hideScrollbar)}
                role="tablist"
                aria-label="Integration examples"
              >
                {snippets.map((snippet, index) => {
                  const isActive = snippet.id === activeSnippet.id
                  return (
                    <button
                      key={snippet.id}
                      ref={(el) => {
                        tabRefs.current[index] = el
                      }}
                      id={`${tabIdPrefix}-tab-${snippet.id}`}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-controls={panelId}
                      tabIndex={isActive ? 0 : -1}
                      {...stylex.props(
                        styles.tab,
                        sharedStyles.focusRing,
                        isActive && styles.tabActive,
                      )}
                      onKeyDown={(event) => {
                        handleTabKeyDown(event, index)
                      }}
                      onClick={() => {
                        setActiveTabId(snippet.id)
                      }}
                    >
                      {snippet.label}
                    </button>
                  )
                })}
              </div>
            </div>

            <div id={panelId} role="tabpanel" aria-labelledby={activeTabDomId}>
              <div {...stylex.props(styles.installBar)}>
                <div {...stylex.props(styles.installCmdWrap, sharedStyles.hideScrollbar)}>
                  <TerminalIcon size="sm" />
                  <code {...stylex.props(styles.installCmd)}>{resolvedInstall}</code>
                </div>
                <button
                  type="button"
                  {...stylex.props(styles.copyBtn, sharedStyles.focusRing, sharedStyles.pressable)}
                  aria-label={
                    copiedKey === 'install' ? 'Install command copied' : 'Copy install command'
                  }
                  onClick={() => {
                    handleCopy('install', resolvedInstall)
                  }}
                >
                  {copiedKey === 'install' ? <CheckIcon size="sm" /> : <CopyIcon size="sm" />}
                  <span>{copiedKey === 'install' ? 'Copied' : 'Copy'}</span>
                </button>
              </div>

              <div {...stylex.props(styles.codeWrap)}>
                <button
                  type="button"
                  {...stylex.props(
                    styles.copyBtn,
                    styles.codeCopyPos,
                    sharedStyles.focusRing,
                    sharedStyles.pressable,
                  )}
                  aria-label={copiedKey === 'code' ? 'Code example copied' : 'Copy code example'}
                  onClick={() => {
                    handleCopy('code', resolvedCode)
                  }}
                >
                  {copiedKey === 'code' ? <CheckIcon size="sm" /> : <CopyIcon size="sm" />}
                  <span>{copiedKey === 'code' ? 'Copied' : 'Copy'}</span>
                </button>

                <HighlightedCode
                  lines={activeSnippet.lines}
                  variant="block"
                  replacePlaceholder={{ from: '__LANG__', to: activeGrammar.id }}
                />
              </div>
            </div>

            <span role="status" aria-live="polite" {...stylex.props(sharedStyles.srOnly)}>
              {copiedKey === 'install'
                ? 'Copied install command to clipboard'
                : copiedKey === 'code'
                  ? 'Copied code example to clipboard'
                  : ''}
            </span>
          </div>
        </div>
      </div>
    </section>
  )
}
