import type { Parser, Tree } from '@lezer/common'
import * as stylex from '@stylexjs/stylex'
import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import {
  defaultGrammarId,
  type GrammarMeta,
  type GrammarSample,
  grammars,
  initialSample,
  loadParser,
  loadSamples,
} from 'virtual:lezer-grammars'

import {
  buildTreeSummary,
  getCursorBreadcrumbs,
  MAX_INSPECTED_NODES,
} from '../editor/parse-tree.ts'
import type { HighlightedLine } from '../editor/static-highlight.ts'
import {
  dispatchLanguageChanged,
  getOriginLabel,
  OPEN_COMMAND_EVENT,
  scrollElementIntoView,
  SELECT_LANGUAGE_EVENT,
  type SelectLanguageDetail,
} from '../lib/events.ts'
import { sharedStyles } from '../styles/shared.ts'
import { colors } from '../tokens/colors.stylex.ts'
import { effects } from '../tokens/effects.stylex.ts'
import { media } from '../tokens/media.stylex.ts'
import { motion } from '../tokens/motion.stylex.ts'
import { radii } from '../tokens/radii.stylex.ts'
import { shadows } from '../tokens/shadows.stylex.ts'
import { spacing } from '../tokens/spacing.stylex.ts'
import { typography } from '../tokens/typography.stylex.ts'

import {
  CodeEditor,
  type EditorCursorInfo,
  type HighlightRange,
  type ParseResult,
  type SelectionRequest,
} from './CodeEditor.tsx'
import { HighlightedCode } from './HighlightedCode.tsx'
import {
  CheckIcon,
  ChevronRightIcon,
  CopyIcon,
  ExternalLinkIcon,
  ResetIcon,
  SearchIcon,
  TreeIcon,
  WrapIcon,
} from './Icons.tsx'
import { LanguageCommandModal } from './LanguageCommandModal.tsx'
import { SamplePicker } from './SamplePicker.tsx'
import { TreeInspector } from './TreeInspector.tsx'

interface ShowcaseIslandProps {
  initialCodeLines: readonly HighlightedLine[]
}

const FEATURED_IDS = [
  'javascript',
  'rust',
  'go',
  'python',
  'sql',
  'toml',
  'dockerfile',
  'yaml',
  'css',
] as const

const BASE_DOCUMENT_TITLE = 'lezer-grammars: Incremental Lezer Grammars for Every Language'

function findGrammar(id: string): GrammarMeta {
  return grammars.find((item) => item.id === id) ?? grammars[0]
}

const styles = stylex.create({
  section: {
    paddingBottom: {
      default: spacing.s32,
      [media.mobile]: spacing.s24,
    },
  },
  frame: {
    borderRadius: radii.xl,
    borderWidth: spacing.borderWidth,
    borderStyle: 'solid',
    borderColor: colors.borderDefault,
    backgroundColor: colors.bgSurface,
    boxShadow: shadows.showcase,
    overflowX: 'hidden',
    overflowY: 'hidden',
  },
  ribbonBar: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.s6,
    paddingBlock: spacing.s5,
    paddingInline: {
      default: spacing.s8,
      [media.mobile]: spacing.s6,
    },
    borderBottomWidth: spacing.borderWidth,
    borderBottomStyle: 'solid',
    borderBottomColor: colors.borderSubtle,
    backgroundColor: colors.bgSurfaceSubtle,
  },
  ribbonLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: spacing.s6,
    minWidth: spacing.s0,
    flexGrow: 1,
  },
  trafficDots: {
    display: {
      default: 'inline-flex',
      [media.mobile]: 'none',
    },
    alignItems: 'center',
    gap: spacing.s3,
    flexShrink: 0,
  },
  dotRed: {
    width: spacing.dotSize,
    height: spacing.dotSize,
    borderRadius: radii.full,
    backgroundColor: colors.dotRed,
  },
  dotYellow: {
    width: spacing.dotSize,
    height: spacing.dotSize,
    borderRadius: radii.full,
    backgroundColor: colors.dotYellow,
  },
  dotGreen: {
    width: spacing.dotSize,
    height: spacing.dotSize,
    borderRadius: radii.full,
    backgroundColor: colors.dotGreen,
  },
  ribbonScroll: {
    display: 'flex',
    alignItems: 'center',
    gap: spacing.s2,
    overflowX: 'auto',
    overflowY: 'hidden',
    minWidth: spacing.s0,
    flexGrow: 1,
    paddingRight: spacing.s8,
    maskImage: effects.maskFadeRight,
    WebkitMaskImage: effects.maskFadeRight,
  },
  activePinnedBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: spacing.s3,
    paddingBlock: spacing.s2,
    paddingInline: spacing.s5,
    borderRadius: radii.md,
    borderWidth: spacing.borderWidth,
    borderStyle: 'solid',
    borderColor: colors.borderAccent,
    backgroundColor: colors.bgAccentSubtle,
    color: colors.textAccent,
    fontSize: typography.sizeXs,
    fontWeight: typography.weightSemibold,
    whiteSpace: 'nowrap',
    flexShrink: 0,
  },
  activePinnedDot: {
    width: spacing.pulseDotSize,
    height: spacing.pulseDotSize,
    borderRadius: radii.full,
    backgroundColor: colors.accent,
    flexShrink: 0,
  },
  ribbonTab: {
    paddingBlock: spacing.s2,
    paddingInline: spacing.s5,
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
  ribbonTabActive: {
    backgroundColor: colors.bgSurface,
    borderColor: colors.borderDefault,
    color: colors.textPrimary,
    fontWeight: typography.weightSemibold,
    boxShadow: shadows.xs,
  },
  allLangsBtn: {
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
      default: colors.bgSurface,
      ':hover': {
        default: null,
        [media.hoverFine]: colors.bgHover,
      },
    },
    color: colors.textSecondary,
    fontFamily: typography.fontSans,
    fontSize: typography.sizeXs,
    fontWeight: typography.weightMedium,
    whiteSpace: 'nowrap',
    cursor: 'pointer',
    flexShrink: 0,
    transitionProperty: 'background-color, border-color, color, transform',
    transitionDuration: {
      default: motion.durationFast,
      [media.reducedMotion]: motion.durationInstant,
    },
    transitionTimingFunction: motion.easeOut,
  },
  toolbar: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing.s4,
    minHeight: spacing.toolbarHeight,
    paddingBlock: spacing.s4,
    paddingInline: {
      default: spacing.s8,
      [media.mobile]: spacing.s6,
    },
    borderBottomWidth: spacing.borderWidth,
    borderBottomStyle: 'solid',
    borderBottomColor: colors.borderSubtle,
    backgroundColor: colors.bgSurface,
  },
  toolbarLeft: {
    display: 'flex',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.s4,
    minWidth: spacing.s0,
  },
  langTitle: {
    fontFamily: typography.fontDisplay,
    fontSize: typography.sizeMd,
    fontWeight: typography.weightSemibold,
    color: colors.textPrimary,
  },
  originPill: {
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
  originPillCustom: {
    borderColor: colors.borderAccent,
    backgroundColor: colors.bgAccentSubtle,
    color: colors.textAccent,
    fontWeight: typography.weightSemibold,
  },
  toolbarRight: {
    display: 'flex',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.s3,
  },
  toolBtn: {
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
    cursor: 'pointer',
    whiteSpace: 'nowrap',
    transitionProperty: 'background-color, border-color, color, transform',
    transitionDuration: {
      default: motion.durationFast,
      [media.reducedMotion]: motion.durationInstant,
    },
    transitionTimingFunction: motion.easeOut,
  },
  toolBtnActive: {
    borderColor: colors.borderAccent,
    backgroundColor: colors.bgAccentSubtle,
    color: colors.textAccent,
  },
  toolBtnDisabled: {
    opacity: effects.opacityDisabled,
    pointerEvents: 'none',
    cursor: 'default',
  },
  toolBtnLabel: {
    display: {
      default: 'inline',
      [media.mobile]: 'none',
    },
  },
  treeToggleCount: {
    fontFamily: typography.fontMono,
    fontSize: typography.size2xs,
    fontVariantNumeric: 'tabular-nums',
    color: colors.textTertiary,
  },
  splitBody: {
    display: 'flex',
    flexDirection: {
      default: 'row',
      [media.tablet]: 'column',
    },
    height: {
      default: spacing.showcaseHeight,
      [media.tablet]: 'auto',
    },
    backgroundColor: colors.bgEditor,
  },
  editorPane: {
    position: 'relative',
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: '0%',
    minWidth: spacing.s0,
    minHeight: {
      default: spacing.s0,
      [media.tablet]: spacing.showcaseHeightMobile,
    },
    height: {
      default: '100%',
      [media.tablet]: spacing.showcaseHeightMobile,
    },
    overflowX: 'hidden',
    overflowY: 'hidden',
  },
  ssrFallback: {
    position: 'absolute',
    inset: spacing.s0,
    paddingBlock: spacing.s6,
    paddingInline: spacing.s12,
    backgroundColor: colors.bgEditor,
    overflowX: 'hidden',
    overflowY: 'hidden',
    pointerEvents: 'none',
  },
  inspectorPane: {
    width: {
      default: spacing.inspectorWidth,
      [media.tablet]: '100%',
    },
    height: {
      default: '100%',
      [media.tablet]: spacing.showcaseHeightMobile,
    },
    flexShrink: 0,
    borderLeftWidth: {
      default: spacing.borderWidth,
      [media.tablet]: spacing.s0,
    },
    borderLeftStyle: 'solid',
    borderLeftColor: colors.borderSubtle,
    borderTopWidth: {
      default: spacing.s0,
      [media.tablet]: spacing.borderWidth,
    },
    borderTopStyle: 'solid',
    borderTopColor: colors.borderSubtle,
  },
  statusBar: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.s6,
    minHeight: spacing.statusBarHeight,
    paddingBlock: spacing.s3,
    paddingInline: {
      default: spacing.s8,
      [media.mobile]: spacing.s6,
    },
    borderTopWidth: spacing.borderWidth,
    borderTopStyle: 'solid',
    borderTopColor: colors.borderSubtle,
    backgroundColor: colors.bgSurfaceSubtle,
    fontSize: typography.size2xs,
    color: colors.textTertiary,
  },
  breadcrumbs: {
    display: 'flex',
    alignItems: 'center',
    gap: spacing.s2,
    overflowX: 'auto',
    overflowY: 'hidden',
    minWidth: spacing.s0,
    flexGrow: 1,
  },
  crumbItem: {
    display: 'inline-flex',
    alignItems: 'center',
  },
  crumbBtn: {
    paddingBlock: spacing.s1,
    paddingInline: spacing.s3,
    borderRadius: radii.xs,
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
      default: colors.textSecondary,
      ':hover': {
        default: null,
        [media.hoverFine]: colors.textPrimary,
      },
    },
    fontFamily: typography.fontMono,
    fontSize: typography.size2xs,
    whiteSpace: 'nowrap',
    cursor: 'pointer',
  },
  crumbError: {
    color: colors.textError,
    fontWeight: typography.weightSemibold,
  },
  statusMeta: {
    display: 'flex',
    alignItems: 'center',
    gap: spacing.s6,
    flexShrink: 0,
    fontFamily: typography.fontMono,
    fontVariantNumeric: 'tabular-nums',
  },
  sourceLink: {
    display: {
      default: 'inline-flex',
      [media.mobile]: 'none',
    },
    alignItems: 'center',
    gap: spacing.s2,
    color: {
      default: colors.textSecondary,
      ':hover': {
        default: null,
        [media.hoverFine]: colors.textAccent,
      },
    },
    textDecorationLine: 'none',
    borderRadius: radii.xs,
  },
  loadError: {
    paddingBlock: spacing.s4,
    paddingInline: spacing.s8,
    backgroundColor: colors.bgErrorSubtle,
    color: colors.textError,
    fontSize: typography.sizeXs,
    borderBottomWidth: spacing.borderWidth,
    borderBottomStyle: 'solid',
    borderBottomColor: colors.borderError,
  },
})

export function ShowcaseIsland({ initialCodeLines }: ShowcaseIslandProps) {
  const sectionRef = useRef<HTMLElement | null>(null)
  const [selectedId, setSelectedId] = useState<string>(defaultGrammarId)
  const [bootstrapped, setBootstrapped] = useState(false)
  const [editorMounted, setEditorMounted] = useState(false)

  const initialDefaultSamples = useMemo<readonly GrammarSample[]>(() => {
    return initialSample ? [initialSample] : []
  }, [])

  const [samples, setSamples] = useState<readonly GrammarSample[]>(initialDefaultSamples)
  const [selectedSampleName, setSelectedSampleName] = useState<string>(
    initialSample?.name ?? findGrammar(defaultGrammarId).defaultSampleName,
  )
  const [code, setCode] = useState<string>(initialSample?.content ?? '')
  const [resetNonce, setResetNonce] = useState(0)

  const [parser, setParser] = useState<Parser | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [parseTree, setParseTree] = useState<Tree | null>(null)
  const [parseTimeMs, setParseTimeMs] = useState<number | null>(null)
  const [cursorInfo, setCursorInfo] = useState<EditorCursorInfo>({ line: 1, col: 1, pos: 0 })
  const [hoverRange, setHoverRange] = useState<HighlightRange | null>(null)
  const [selectionRequest, setSelectionRequest] = useState<SelectionRequest | null>(null)
  const [showTree, setShowTree] = useState(false)
  const [lineWrapping, setLineWrapping] = useState(false)
  const [commandOpen, setCommandOpen] = useState(false)
  const [copiedCode, setCopiedCode] = useState(false)

  const parserCacheRef = useRef<Map<string, Parser>>(new Map())
  const samplesCacheRef = useRef<Map<string, readonly GrammarSample[]>>(new Map())
  const selectedIdRef = useRef(selectedId)
  const copyTimerRef = useRef<number | null>(null)

  useEffect(() => {
    selectedIdRef.current = selectedId
  }, [selectedId])

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const fromUrl = params.get('lang')
    if (fromUrl && grammars.some((item) => item.id === fromUrl)) {
      if (fromUrl !== defaultGrammarId) {
        setSelectedId(fromUrl)
      }
      dispatchLanguageChanged({ id: fromUrl })
    }
    setBootstrapped(true)
  }, [])

  const activeGrammar = useMemo(() => findGrammar(selectedId), [selectedId])

  const featuredGrammars = useMemo(() => {
    const picked: GrammarMeta[] = []
    for (const id of FEATURED_IDS) {
      const match = grammars.find((item) => item.id === id)
      if (match) picked.push(match)
    }
    if (picked.length < 9) {
      for (const grammar of grammars) {
        if (picked.length >= 9) break
        if (!picked.some((item) => item.id === grammar.id)) {
          picked.push(grammar)
        }
      }
    }
    return picked
  }, [])

  const isSelectedInFeatured = useMemo(() => {
    return featuredGrammars.some((item) => item.id === selectedId)
  }, [featuredGrammars, selectedId])

  const handleSelectLanguage = useCallback(
    (nextId: string, options?: { pushHistory?: boolean; scrollToShowcase?: boolean }) => {
      if (!grammars.some((item) => item.id === nextId)) return

      const isSame = nextId === selectedIdRef.current
      if (!isSame) {
        setSelectedId(nextId)
        setHoverRange(null)
        setLoadError(null)

        const cachedParser = parserCacheRef.current.get(nextId)
        if (!cachedParser) {
          setParseTree(null)
          setParseTimeMs(null)
        }

        const nextGrammar = findGrammar(nextId)
        document.title =
          nextId === defaultGrammarId ? BASE_DOCUMENT_TITLE : `${nextGrammar.name} | lezer-grammars`

        if (options?.pushHistory !== false) {
          const url = new URL(window.location.href)
          url.searchParams.set('lang', nextId)
          window.history.pushState({ lang: nextId }, '', url)
        }

        dispatchLanguageChanged({ id: nextId })
      }

      if (options?.scrollToShowcase) {
        scrollElementIntoView(sectionRef.current, 'start')
      }
    },
    [],
  )

  useEffect(() => {
    if (!bootstrapped) return

    let cancelled = false
    const cachedParser = parserCacheRef.current.get(selectedId) ?? null
    const cachedSamples = samplesCacheRef.current.get(selectedId) ?? null

    if (cachedParser) {
      setParser(cachedParser)
    }

    if (cachedSamples && cachedSamples.length > 0) {
      setSamples(cachedSamples)
      setSelectedSampleName(cachedSamples[0].name)
      setCode(cachedSamples[0].content)
      setResetNonce((prev) => prev + 1)
    }

    const parserPromise = cachedParser
      ? Promise.resolve({ parser: cachedParser })
      : loadParser(selectedId)
    const samplesPromise = cachedSamples ? Promise.resolve(cachedSamples) : loadSamples(selectedId)

    void Promise.all([parserPromise, samplesPromise])
      .then(([parserMod, loadedSamples]) => {
        if (cancelled) return
        parserCacheRef.current.set(selectedId, parserMod.parser)
        samplesCacheRef.current.set(selectedId, loadedSamples)
        setLoadError(null)
        setParser(parserMod.parser)
        if (!cachedSamples) {
          setSamples(loadedSamples)
          const first = loadedSamples[0]
          if (first) {
            setSelectedSampleName(first.name)
            setCode((current) => {
              if (selectedId === defaultGrammarId && current !== (initialSample?.content ?? '')) {
                return current
              }
              return first.content
            })
            if (selectedId !== defaultGrammarId) {
              setResetNonce((prev) => prev + 1)
            }
          }
        }
      })
      .catch((error: unknown) => {
        if (cancelled) return
        setLoadError(error instanceof Error ? error.message : 'Failed to load grammar')
      })

    return () => {
      cancelled = true
    }
  }, [bootstrapped, selectedId])

  useEffect(() => {
    const onPopState = (): void => {
      const fromUrl = new URLSearchParams(window.location.search).get('lang')
      const targetId =
        fromUrl && grammars.some((item) => item.id === fromUrl) ? fromUrl : defaultGrammarId
      handleSelectLanguage(targetId, { pushHistory: false })
    }

    const onSelectEvent = (event: Event): void => {
      const detail = (event as CustomEvent<SelectLanguageDetail>).detail
      if (!detail?.id) return
      handleSelectLanguage(detail.id, { scrollToShowcase: detail.scrollToShowcase })
    }

    const onOpenCommand = (): void => {
      setCommandOpen(true)
    }

    const onGlobalKeyDown = (event: KeyboardEvent): void => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setCommandOpen((prev) => !prev)
      }
    }

    window.addEventListener('popstate', onPopState)
    window.addEventListener(SELECT_LANGUAGE_EVENT, onSelectEvent)
    window.addEventListener(OPEN_COMMAND_EVENT, onOpenCommand)
    window.addEventListener('keydown', onGlobalKeyDown)
    return () => {
      window.removeEventListener('popstate', onPopState)
      window.removeEventListener(SELECT_LANGUAGE_EVENT, onSelectEvent)
      window.removeEventListener(OPEN_COMMAND_EVENT, onOpenCommand)
      window.removeEventListener('keydown', onGlobalKeyDown)
    }
  }, [handleSelectLanguage])

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current)
      }
    }
  }, [])

  const activeSample = useMemo(() => {
    return samples.find((item) => item.name === selectedSampleName) ?? samples[0] ?? null
  }, [samples, selectedSampleName])

  const isDirty = activeSample !== null && code !== activeSample.content

  const handleSelectSample = useCallback(
    (name: string) => {
      const target = samples.find((item) => item.name === name)
      if (!target) return
      setSelectedSampleName(target.name)
      setCode(target.content)
      setResetNonce((prev) => prev + 1)
      setHoverRange(null)
    },
    [samples],
  )

  const handleReset = useCallback(() => {
    if (!activeSample) return
    setCode(activeSample.content)
    setResetNonce((prev) => prev + 1)
    setHoverRange(null)
  }, [activeSample])

  const handleCopyCode = useCallback(() => {
    if (!('clipboard' in navigator)) return
    void navigator.clipboard.writeText(code).then(() => {
      setCopiedCode(true)
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current)
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedCode(false)
      }, 1800)
    })
  }, [code])

  const handleParse = useCallback((result: ParseResult) => {
    setParseTree(result.tree)
    setParseTimeMs(result.parseTimeMs)
  }, [])

  const handleSelectRange = useCallback((range: HighlightRange) => {
    setSelectionRequest({
      from: range.from,
      to: range.to,
      nonce: Date.now(),
    })
  }, [])

  const deferredTree = useDeferredValue(parseTree)

  const treeSummary = useMemo(() => {
    if (!showTree || !deferredTree) return null
    return buildTreeSummary(deferredTree, code)
  }, [showTree, deferredTree, code])

  const breadcrumbs = useMemo(() => {
    if (!deferredTree) return []
    return getCursorBreadcrumbs(deferredTree, cursorInfo.pos)
  }, [deferredTree, cursorInfo.pos])

  const originLabel = getOriginLabel(activeGrammar)
  const treeCountText =
    treeSummary !== null
      ? treeSummary.truncated
        ? `${MAX_INSPECTED_NODES.toLocaleString()}+`
        : treeSummary.totalNodes.toLocaleString()
      : null

  return (
    <section
      ref={sectionRef}
      id="showcase"
      aria-label="Interactive grammar showcase"
      {...stylex.props(styles.section)}
    >
      <div {...stylex.props(sharedStyles.sectionContainer)}>
        <div {...stylex.props(styles.frame)}>
          <div {...stylex.props(styles.ribbonBar)}>
            <div {...stylex.props(styles.ribbonLeft)}>
              <div {...stylex.props(styles.trafficDots)} aria-hidden="true">
                <span {...stylex.props(styles.dotRed)} />
                <span {...stylex.props(styles.dotYellow)} />
                <span {...stylex.props(styles.dotGreen)} />
              </div>

              <div
                {...stylex.props(styles.ribbonScroll, sharedStyles.hideScrollbar)}
                role="tablist"
                aria-label="Featured languages"
              >
                {!isSelectedInFeatured && (
                  <span {...stylex.props(styles.activePinnedBadge)}>
                    <span {...stylex.props(styles.activePinnedDot)} aria-hidden="true" />
                    {activeGrammar.name}
                  </span>
                )}
                {featuredGrammars.map((grammar) => {
                  const isActive = grammar.id === selectedId
                  return (
                    <button
                      key={grammar.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      {...stylex.props(
                        styles.ribbonTab,
                        sharedStyles.focusRing,
                        isActive && styles.ribbonTabActive,
                      )}
                      onClick={() => {
                        handleSelectLanguage(grammar.id)
                      }}
                    >
                      {grammar.name}
                    </button>
                  )
                })}
              </div>
            </div>

            <button
              type="button"
              {...stylex.props(styles.allLangsBtn, sharedStyles.focusRing, sharedStyles.pressable)}
              onClick={() => {
                setCommandOpen(true)
              }}
            >
              <SearchIcon size="sm" />
              <span>All {grammars.length}</span>
            </button>
          </div>

          <div {...stylex.props(styles.toolbar)}>
            <div {...stylex.props(styles.toolbarLeft)}>
              <span {...stylex.props(styles.langTitle)}>{activeGrammar.name}</span>
              <span
                {...stylex.props(
                  styles.originPill,
                  activeGrammar.origin === 'custom' && styles.originPillCustom,
                )}
              >
                {originLabel}
              </span>
              <SamplePicker
                samples={samples}
                selectedSampleName={selectedSampleName}
                onSelect={handleSelectSample}
              />
            </div>

            <div {...stylex.props(styles.toolbarRight)}>
              <button
                type="button"
                {...stylex.props(
                  styles.toolBtn,
                  sharedStyles.focusRing,
                  sharedStyles.pressable,
                  showTree && styles.toolBtnActive,
                )}
                aria-pressed={showTree}
                onClick={() => {
                  setShowTree((prev) => !prev)
                }}
              >
                <TreeIcon size="sm" />
                <span {...stylex.props(styles.toolBtnLabel)}>Syntax Tree</span>
                {treeCountText && (
                  <span {...stylex.props(styles.treeToggleCount)}>({treeCountText})</span>
                )}
              </button>

              <button
                type="button"
                {...stylex.props(
                  styles.toolBtn,
                  sharedStyles.focusRing,
                  sharedStyles.pressable,
                  lineWrapping && styles.toolBtnActive,
                )}
                aria-pressed={lineWrapping}
                aria-label="Toggle line wrapping"
                onClick={() => {
                  setLineWrapping((prev) => !prev)
                }}
              >
                <WrapIcon size="sm" />
                <span {...stylex.props(styles.toolBtnLabel)}>Wrap</span>
              </button>

              <button
                type="button"
                disabled={!isDirty}
                {...stylex.props(
                  styles.toolBtn,
                  sharedStyles.focusRing,
                  isDirty ? sharedStyles.pressable : styles.toolBtnDisabled,
                )}
                aria-label="Reset sample code"
                onClick={handleReset}
              >
                <ResetIcon size="sm" />
                <span {...stylex.props(styles.toolBtnLabel)}>Reset</span>
              </button>

              <button
                type="button"
                {...stylex.props(styles.toolBtn, sharedStyles.focusRing, sharedStyles.pressable)}
                aria-label="Copy code"
                onClick={handleCopyCode}
              >
                {copiedCode ? <CheckIcon size="sm" /> : <CopyIcon size="sm" />}
                <span {...stylex.props(styles.toolBtnLabel)}>{copiedCode ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          </div>

          {loadError && (
            <div role="alert" {...stylex.props(styles.loadError)}>
              Could not load {activeGrammar.name}: {loadError}
            </div>
          )}

          <div {...stylex.props(styles.splitBody)}>
            <div {...stylex.props(styles.editorPane)}>
              {!editorMounted && (
                <div {...stylex.props(styles.ssrFallback)} aria-hidden="true">
                  <HighlightedCode lines={initialCodeLines} variant="block" />
                </div>
              )}
              <CodeEditor
                value={code}
                languageId={selectedId}
                languageName={activeGrammar.name}
                parser={parser}
                lineWrapping={lineWrapping}
                inspectTree={showTree}
                resetNonce={resetNonce}
                highlightedRange={hoverRange}
                selectionRequest={selectionRequest}
                onChange={setCode}
                onParse={handleParse}
                onCursorChange={setCursorInfo}
                onMount={() => {
                  setEditorMounted(true)
                }}
              />
            </div>

            {showTree && (
              <div {...stylex.props(styles.inspectorPane)}>
                <TreeInspector
                  key={`${selectedId}:${selectedSampleName}`}
                  summary={treeSummary}
                  cursorPos={cursorInfo.pos}
                  onHoverRange={setHoverRange}
                  onSelectRange={handleSelectRange}
                />
              </div>
            )}
          </div>

          <div {...stylex.props(styles.statusBar)}>
            <div
              {...stylex.props(styles.breadcrumbs, sharedStyles.hideScrollbar)}
              aria-label="Syntax node path"
            >
              {breadcrumbs.length > 0 ? (
                breadcrumbs.map((segment, index) => (
                  <span key={segment.id} {...stylex.props(styles.crumbItem)}>
                    {index > 0 && <ChevronRightIcon size="sm" />}
                    <button
                      type="button"
                      {...stylex.props(
                        styles.crumbBtn,
                        sharedStyles.focusRing,
                        segment.isError && styles.crumbError,
                      )}
                      onMouseEnter={() => {
                        setHoverRange({ from: segment.from, to: segment.to })
                      }}
                      onMouseLeave={() => {
                        setHoverRange(null)
                      }}
                      onClick={() => {
                        handleSelectRange({ from: segment.from, to: segment.to })
                      }}
                    >
                      {segment.name}
                    </button>
                  </span>
                ))
              ) : (
                <span>Parsing {activeGrammar.name}…</span>
              )}
            </div>

            <div {...stylex.props(styles.statusMeta)}>
              <span>
                Ln {cursorInfo.line}, Col {cursorInfo.col}
              </span>
              {parseTimeMs !== null && (
                <span>{parseTimeMs < 0.1 ? '<0.1 ms' : `${parseTimeMs.toFixed(1)} ms`}</span>
              )}
              <a
                href={activeGrammar.githubPath}
                target="_blank"
                rel="noopener noreferrer"
                {...stylex.props(styles.sourceLink, sharedStyles.focusRing)}
              >
                <span>Source</span>
                <ExternalLinkIcon size="sm" />
              </a>
            </div>
          </div>
        </div>
      </div>

      <LanguageCommandModal
        open={commandOpen}
        grammars={grammars}
        selectedId={selectedId}
        onSelect={(id) => {
          handleSelectLanguage(id)
        }}
        onClose={() => {
          setCommandOpen(false)
        }}
      />
    </section>
  )
}
