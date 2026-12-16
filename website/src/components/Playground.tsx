import type { Parser, Tree } from '@lezer/common'
import * as stylex from '@stylexjs/stylex'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  defaultGrammarId,
  type GrammarSample,
  grammars,
  initialSamples,
  loadParser,
  loadSamples,
} from 'virtual:lezer-grammars'

import { buildTreeSummary, getCursorBreadcrumbs } from '../editor/parse-tree.ts'
import { darkThemeClass, lightThemeClass } from '../styles/page.ts'
import { colors } from '../tokens/colors.stylex.ts'
import { motion } from '../tokens/motion.stylex.ts'
import { radii } from '../tokens/radii.stylex.ts'
import { shadows } from '../tokens/shadows.stylex.ts'
import { spacing } from '../tokens/spacing.stylex.ts'
import {
  darkColorTheme,
  darkShadowTheme,
  lightColorTheme,
  lightShadowTheme,
} from '../tokens/themes.stylex.ts'
import { typography } from '../tokens/typography.stylex.ts'

import {
  CodeEditor,
  type EditorCursorInfo,
  type HighlightRange,
  type ParseResult,
  type SelectionRequest,
} from './CodeEditor.tsx'
import {
  BrandMarkIcon,
  CheckIcon,
  ChevronRightIcon,
  CopyIcon,
  GitHubIcon,
  MenuIcon,
  MonitorIcon,
  MoonIcon,
  ResetIcon,
  SunIcon,
  TreeIcon,
  WrapIcon,
} from './Icons.tsx'
import { InstallBar } from './InstallBar.tsx'
import { LanguageSidebar } from './LanguageSidebar.tsx'
import { SamplePicker } from './SamplePicker.tsx'
import { TreeInspector } from './TreeInspector.tsx'

type ThemeMode = 'system' | 'light' | 'dark'
type MobilePane = 'editor' | 'tree'

const THEME_STORAGE_KEY = 'lezer-grammars-theme'
const HOVER_FINE = '@media (hover: hover) and (pointer: fine)'
const REDUCED_MOTION = '@media (prefers-reduced-motion: reduce)'
const TABLET = '@media (max-width: 1080px)'
const MOBILE = '@media (max-width: 840px)'

const styles = stylex.create({
  shell: {
    display: 'flex',
    flexDirection: 'column',
    height: '100dvh',
    minHeight: '100dvh',
    backgroundColor: colors.bgCanvas,
    color: colors.textPrimary,
    fontFamily: typography.fontSans,
    boxSizing: 'border-box',
    overflow: 'hidden',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.s6,
    height: spacing.headerHeight,
    flexShrink: 0,
    paddingLeft: spacing.s8,
    paddingRight: spacing.s8,
    backgroundColor: colors.bgSurface,
    borderBottomWidth: spacing.borderWidth,
    borderBottomStyle: 'solid',
    borderBottomColor: colors.borderSubtle,
    [MOBILE]: {
      paddingLeft: spacing.s5,
      paddingRight: spacing.s5,
      gap: spacing.s4,
    },
  },
  headerLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: spacing.s5,
    minWidth: 0,
  },
  mobileMenuButton: {
    display: 'none',
    alignItems: 'center',
    gap: spacing.s3,
    height: spacing.touchTarget,
    paddingLeft: spacing.s4,
    paddingRight: spacing.s5,
    borderWidth: spacing.borderWidth,
    borderStyle: 'solid',
    borderColor: colors.borderDefault,
    borderRadius: radii.md,
    backgroundColor: colors.bgSurfaceSubtle,
    color: colors.textPrimary,
    fontFamily: typography.fontSans,
    fontSize: typography.sizeSm,
    fontWeight: typography.weightMedium,
    cursor: 'pointer',
    flexShrink: 0,
    transitionProperty: 'background-color, border-color, transform',
    transitionDuration: {
      default: motion.durationFast,
      [REDUCED_MOTION]: motion.durationInstant,
    },
    transitionTimingFunction: motion.easeOut,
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
    [MOBILE]: {
      display: 'inline-flex',
    },
  },
  brandLink: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: spacing.s4,
    color: colors.textPrimary,
    textDecoration: 'none',
    minWidth: 0,
    ':focus-visible': {
      outline: 'none',
      boxShadow: shadows.focusRing,
      borderRadius: radii.sm,
    },
  },
  brandIconWrap: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: spacing.s14,
    height: spacing.s14,
    borderRadius: radii.md,
    backgroundColor: colors.bgAccentSubtle,
    color: colors.textAccent,
    flexShrink: 0,
  },
  brandTextGroup: {
    display: 'flex',
    alignItems: 'baseline',
    gap: spacing.s4,
    minWidth: 0,
  },
  brandTitle: {
    fontFamily: typography.fontMono,
    fontSize: typography.sizeBase,
    fontWeight: typography.weightSemibold,
    letterSpacing: typography.trackingTight,
    whiteSpace: 'nowrap',
    [MOBILE]: {
      display: 'none',
    },
  },
  brandCount: {
    fontFamily: typography.fontMono,
    fontSize: typography.size2xs,
    color: colors.textTertiary,
    backgroundColor: colors.bgSurfaceSubtle,
    borderWidth: spacing.borderWidth,
    borderStyle: 'solid',
    borderColor: colors.borderSubtle,
    paddingTop: spacing.s1,
    paddingBottom: spacing.s1,
    paddingLeft: spacing.s3,
    paddingRight: spacing.s3,
    borderRadius: radii.full,
    whiteSpace: 'nowrap',
    [MOBILE]: {
      display: 'none',
    },
  },
  headerRight: {
    display: 'flex',
    alignItems: 'center',
    gap: spacing.s4,
    flexShrink: 0,
  },
  treeToggleDesktop: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: spacing.s3,
    height: spacing.touchTarget,
    paddingLeft: spacing.s5,
    paddingRight: spacing.s5,
    borderWidth: spacing.borderWidth,
    borderStyle: 'solid',
    borderColor: colors.borderDefault,
    borderRadius: radii.md,
    backgroundColor: colors.bgSurface,
    color: colors.textSecondary,
    fontFamily: typography.fontSans,
    fontSize: typography.sizeXs,
    fontWeight: typography.weightMedium,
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
    [TABLET]: {
      display: 'none',
    },
  },
  treeToggleActive: {
    backgroundColor: colors.bgAccentSubtle,
    borderColor: colors.borderAccent,
    color: colors.textAccent,
    ':hover': {
      [HOVER_FINE]: {
        backgroundColor: colors.bgAccentHover,
        color: colors.textAccent,
      },
    },
  },
  themeGroup: {
    display: 'inline-flex',
    alignItems: 'center',
    padding: spacing.s1,
    borderRadius: radii.md,
    backgroundColor: colors.bgSurfaceSubtle,
    borderWidth: spacing.borderWidth,
    borderStyle: 'solid',
    borderColor: colors.borderSubtle,
  },
  themeButton: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: spacing.s14,
    height: spacing.s14,
    borderWidth: spacing.s0,
    borderRadius: radii.sm,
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
  themeButtonActive: {
    backgroundColor: colors.bgSurface,
    color: colors.textPrimary,
    boxShadow: shadows.xs,
  },
  githubLink: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: spacing.touchTarget,
    height: spacing.touchTarget,
    borderRadius: radii.md,
    color: colors.textSecondary,
    textDecoration: 'none',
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
  workspace: {
    display: 'flex',
    flex: 1,
    minHeight: 0,
    overflow: 'hidden',
  },
  sidebarSlot: {
    width: spacing.sidebarWidth,
    flexShrink: 0,
    minHeight: 0,
    [MOBILE]: {
      display: 'none',
    },
  },
  main: {
    display: 'flex',
    flexDirection: 'column',
    flex: 1,
    minWidth: 0,
    minHeight: 0,
    overflow: 'hidden',
  },
  stageHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing.s5,
    paddingTop: spacing.s6,
    paddingBottom: spacing.s6,
    paddingLeft: spacing.s8,
    paddingRight: spacing.s8,
    backgroundColor: colors.bgSurface,
    borderBottomWidth: spacing.borderWidth,
    borderBottomStyle: 'solid',
    borderBottomColor: colors.borderSubtle,
    [MOBILE]: {
      paddingTop: spacing.s5,
      paddingBottom: spacing.s5,
      paddingLeft: spacing.s6,
      paddingRight: spacing.s6,
      gap: spacing.s4,
    },
  },
  langMeta: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing.s2,
    minWidth: 0,
  },
  langTitleRow: {
    display: 'flex',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.s4,
  },
  langTitle: {
    margin: spacing.s0,
    fontSize: typography.sizeLg,
    fontWeight: typography.weightSemibold,
    letterSpacing: typography.trackingTight,
    lineHeight: typography.leadingTight,
    color: colors.textPrimary,
  },
  originBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    fontSize: typography.size2xs,
    fontWeight: typography.weightMedium,
    fontFamily: typography.fontMono,
    color: colors.textSecondary,
    backgroundColor: colors.bgSurfaceSubtle,
    borderWidth: spacing.borderWidth,
    borderStyle: 'solid',
    borderColor: colors.borderSubtle,
    paddingTop: spacing.s1,
    paddingBottom: spacing.s1,
    paddingLeft: spacing.s3,
    paddingRight: spacing.s3,
    borderRadius: radii.full,
  },
  originBadgeCustom: {
    color: colors.textAccent,
    backgroundColor: colors.bgAccentSubtle,
    borderColor: colors.borderAccent,
  },
  langDesc: {
    margin: spacing.s0,
    fontSize: typography.sizeSm,
    color: colors.textSecondary,
    lineHeight: typography.leadingNormal,
  },
  toolbar: {
    display: 'flex',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.s3,
  },
  sampleSelectWrap: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: spacing.s3,
  },
  sampleSelectLabel: {
    fontSize: typography.sizeXs,
    color: colors.textTertiary,
    [MOBILE]: {
      display: 'none',
    },
  },
  toolButton: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: spacing.s2,
    height: spacing.touchTarget,
    paddingLeft: spacing.s5,
    paddingRight: spacing.s5,
    borderWidth: spacing.borderWidth,
    borderStyle: 'solid',
    borderColor: colors.borderDefault,
    borderRadius: radii.md,
    backgroundColor: colors.bgSurface,
    color: colors.textSecondary,
    fontFamily: typography.fontSans,
    fontSize: typography.sizeXs,
    fontWeight: typography.weightMedium,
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
        borderColor: colors.borderStrong,
      },
    },
    ':active': {
      transform: {
        default: motion.scalePress,
        [REDUCED_MOTION]: 'none',
      },
    },
    ':disabled': {
      opacity: 0.45,
      cursor: 'default',
    },
    ':focus-visible': {
      outline: 'none',
      boxShadow: shadows.focusRing,
    },
  },
  toolButtonActive: {
    backgroundColor: colors.bgAccentSubtle,
    borderColor: colors.borderAccent,
    color: colors.textAccent,
  },
  mobileTabs: {
    display: 'none',
    alignItems: 'center',
    gap: spacing.s2,
    paddingTop: spacing.s3,
    paddingBottom: spacing.s3,
    paddingLeft: spacing.s6,
    paddingRight: spacing.s6,
    backgroundColor: colors.bgSurface,
    borderBottomWidth: spacing.borderWidth,
    borderBottomStyle: 'solid',
    borderBottomColor: colors.borderSubtle,
    [TABLET]: {
      display: 'flex',
    },
  },
  mobileTabButton: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: spacing.s3,
    height: spacing.touchTarget,
    paddingLeft: spacing.s6,
    paddingRight: spacing.s6,
    borderWidth: spacing.borderWidth,
    borderStyle: 'solid',
    borderColor: 'transparent',
    borderRadius: radii.md,
    backgroundColor: 'transparent',
    color: colors.textSecondary,
    fontFamily: typography.fontSans,
    fontSize: typography.sizeXs,
    fontWeight: typography.weightMedium,
    cursor: 'pointer',
    transitionProperty: 'background-color, color, border-color',
    transitionDuration: {
      default: motion.durationFast,
      [REDUCED_MOTION]: motion.durationInstant,
    },
    transitionTimingFunction: motion.easeOut,
    ':focus-visible': {
      outline: 'none',
      boxShadow: shadows.focusRing,
    },
  },
  mobileTabButtonActive: {
    backgroundColor: colors.bgAccentSubtle,
    borderColor: colors.borderAccent,
    color: colors.textAccent,
    fontWeight: typography.weightSemibold,
  },
  splitArea: {
    display: 'flex',
    flex: 1,
    minHeight: 0,
    overflow: 'hidden',
    position: 'relative',
  },
  editorPane: {
    flex: 1,
    minWidth: 0,
    minHeight: 0,
    position: 'relative',
    backgroundColor: colors.bgEditor,
  },
  paneHiddenOnTablet: {
    [TABLET]: {
      display: 'none',
    },
  },
  inspectorPane: {
    width: spacing.inspectorWidth,
    flexShrink: 0,
    minHeight: 0,
    [TABLET]: {
      width: '100%',
      flex: 1,
    },
  },
  inspectorHiddenDesktop: {
    display: 'none',
    [TABLET]: {
      display: 'flex',
      flexDirection: 'column',
    },
  },
  loadingBanner: {
    position: 'absolute',
    top: spacing.s4,
    right: spacing.s6,
    zIndex: 5,
    paddingTop: spacing.s2,
    paddingBottom: spacing.s2,
    paddingLeft: spacing.s4,
    paddingRight: spacing.s4,
    borderRadius: radii.full,
    backgroundColor: colors.bgSurfaceElevated,
    borderWidth: spacing.borderWidth,
    borderStyle: 'solid',
    borderColor: colors.borderDefault,
    boxShadow: shadows.sm,
    fontFamily: typography.fontMono,
    fontSize: typography.size2xs,
    color: colors.textSecondary,
  },
  errorBanner: {
    paddingTop: spacing.s4,
    paddingBottom: spacing.s4,
    paddingLeft: spacing.s8,
    paddingRight: spacing.s8,
    backgroundColor: colors.bgErrorSubtle,
    color: colors.textError,
    fontSize: typography.sizeSm,
    borderBottomWidth: spacing.borderWidth,
    borderBottomStyle: 'solid',
    borderBottomColor: colors.borderError,
  },
  statusBar: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.s6,
    height: spacing.statusBarHeight,
    flexShrink: 0,
    paddingLeft: spacing.s8,
    paddingRight: spacing.s8,
    backgroundColor: colors.bgSurface,
    borderTopWidth: spacing.borderWidth,
    borderTopStyle: 'solid',
    borderTopColor: colors.borderSubtle,
    fontSize: typography.size2xs,
    fontFamily: typography.fontMono,
    color: colors.textTertiary,
    [MOBILE]: {
      paddingLeft: spacing.s5,
      paddingRight: spacing.s5,
    },
  },
  breadcrumbs: {
    display: 'flex',
    alignItems: 'center',
    gap: spacing.s1,
    minWidth: 0,
    overflowX: 'auto',
    whiteSpace: 'nowrap',
  },
  breadcrumbItem: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: spacing.s1,
    flexShrink: 0,
  },
  breadcrumbButton: {
    borderWidth: spacing.s0,
    borderRadius: radii.xs,
    paddingTop: spacing.s1,
    paddingBottom: spacing.s1,
    paddingLeft: spacing.s2,
    paddingRight: spacing.s2,
    backgroundColor: 'transparent',
    color: colors.textSecondary,
    fontFamily: typography.fontMono,
    fontSize: typography.size2xs,
    cursor: 'pointer',
    transitionProperty: 'background-color, color',
    transitionDuration: {
      default: motion.durationFast,
      [REDUCED_MOTION]: motion.durationInstant,
    },
    transitionTimingFunction: motion.easeOut,
    ':hover': {
      [HOVER_FINE]: {
        backgroundColor: colors.bgHover,
        color: colors.textAccent,
      },
    },
    ':focus-visible': {
      outline: 'none',
      boxShadow: shadows.focusRing,
    },
  },
  breadcrumbCurrent: {
    color: colors.textAccent,
    fontWeight: typography.weightSemibold,
  },
  breadcrumbError: {
    color: colors.textError,
    fontWeight: typography.weightSemibold,
  },
  statusMetrics: {
    display: 'flex',
    alignItems: 'center',
    gap: spacing.s5,
    flexShrink: 0,
  },
  statusErrorPill: {
    color: colors.textError,
    fontWeight: typography.weightMedium,
  },
  statusValidPill: {
    color: colors.textSuccess,
    fontWeight: typography.weightMedium,
  },
  drawerBackdrop: {
    position: 'fixed',
    inset: spacing.s0,
    zIndex: 40,
    display: 'flex',
    backgroundColor: colors.bgBackdrop,
  },
  drawerDismissArea: {
    flex: 1,
    borderWidth: spacing.s0,
    backgroundColor: 'transparent',
    cursor: 'default',
  },
})

function readInitialLanguageId(): string {
  if (typeof window === 'undefined') return defaultGrammarId
  const params = new URLSearchParams(window.location.search)
  const fromQuery = params.get('lang')
  if (fromQuery && grammars.some((grammar) => grammar.id === fromQuery)) {
    return fromQuery
  }
  const fromHash = window.location.hash.replace(/^#/, '')
  if (fromHash && grammars.some((grammar) => grammar.id === fromHash)) {
    return fromHash
  }
  return defaultGrammarId
}

function readStoredTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'system'
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY)
    if (saved === 'light' || saved === 'dark' || saved === 'system') {
      return saved
    }
  } catch {
    // Ignore storage failures in private browsing.
  }
  return 'system'
}

export function Playground() {
  const [selectedId, setSelectedId] = useState<string>(defaultGrammarId)
  const [themeMode, setThemeMode] = useState<ThemeMode>('system')
  const [showTreeDesktop, setShowTreeDesktop] = useState(true)
  const [mobilePane, setMobilePane] = useState<MobilePane>('editor')
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false)
  const [lineWrapping, setLineWrapping] = useState(false)
  const [copiedCode, setCopiedCode] = useState(false)

  const [samplesByLang, setSamplesByLang] = useState<Record<string, readonly GrammarSample[]>>(
    () => ({ ...initialSamples }),
  )
  const [selectedSampleName, setSelectedSampleName] = useState<string>(() => {
    const initial = grammars.find((grammar) => grammar.id === defaultGrammarId)
    return initial?.defaultSampleName ?? ''
  })
  const [code, setCode] = useState<string>(() => {
    const initialList = initialSamples[defaultGrammarId]
    return initialList?.[0]?.content ?? ''
  })

  const [parser, setParser] = useState<Parser | null>(null)
  const [loadingGrammar, setLoadingGrammar] = useState(false)
  const [loadError, setLoadError] = useState<string | null>(null)

  const [parseTree, setParseTree] = useState<Tree | null>(null)
  const [parseTimeMs, setParseTimeMs] = useState<number | null>(null)
  const [cursorInfo, setCursorInfo] = useState<EditorCursorInfo>({ line: 1, col: 1, pos: 0 })
  const [highlightedRange, setHighlightedRange] = useState<HighlightRange | null>(null)
  const [selectionRequest, setSelectionRequest] = useState<SelectionRequest | null>(null)

  const parserCacheRef = useRef<Map<string, Parser>>(new Map())
  const searchInputRef = useRef<HTMLInputElement | null>(null)
  const selectionNonceRef = useRef(0)

  const activeGrammar = useMemo(
    () => grammars.find((grammar) => grammar.id === selectedId) ?? grammars[0],
    [selectedId],
  )

  const activeSamples = useMemo(() => samplesByLang[selectedId] ?? [], [samplesByLang, selectedId])

  const activeSample = useMemo(
    () => activeSamples.find((sample) => sample.name === selectedSampleName) ?? activeSamples[0],
    [activeSamples, selectedSampleName],
  )

  const isModified = activeSample ? code !== activeSample.content : false

  const treeSummary = useMemo(
    () => (parseTree ? buildTreeSummary(parseTree, code) : null),
    [parseTree, code],
  )

  const breadcrumbs = useMemo(
    () => (parseTree ? getCursorBreadcrumbs(parseTree, cursorInfo.pos) : []),
    [parseTree, cursorInfo.pos],
  )

  useEffect(() => {
    const urlLang = readInitialLanguageId()
    if (urlLang !== defaultGrammarId) {
      setSelectedId(urlLang)
    }
    setThemeMode(readStoredTheme())
  }, [])

  useEffect(() => {
    const rootEl = document.documentElement
    const lightClasses = lightThemeClass.split(' ').filter(Boolean)
    const darkClasses = darkThemeClass.split(' ').filter(Boolean)
    rootEl.classList.remove(...lightClasses, ...darkClasses)

    if (themeMode === 'light') {
      rootEl.classList.add(...lightClasses)
      rootEl.style.colorScheme = 'light'
    } else if (themeMode === 'dark') {
      rootEl.classList.add(...darkClasses)
      rootEl.style.colorScheme = 'dark'
    } else {
      rootEl.style.colorScheme = 'light dark'
    }

    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, themeMode)
    } catch {
      // Ignore storage failures.
    }
  }, [themeMode])

  useEffect(() => {
    function handlePopState(): void {
      setSelectedId(readInitialLanguageId())
    }
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  useEffect(() => {
    function handleGlobalKeyDown(event: globalThis.KeyboardEvent): void {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        if (window.innerWidth <= 840) {
          setMobileDrawerOpen(true)
        } else {
          searchInputRef.current?.focus()
          searchInputRef.current?.select()
        }
        return
      }

      if (event.key === '/' && !event.metaKey && !event.ctrlKey && !event.altKey) {
        const target = event.target as HTMLElement | null
        const isEditable =
          target != null &&
          (target.tagName === 'INPUT' ||
            target.tagName === 'TEXTAREA' ||
            target.tagName === 'SELECT' ||
            target.isContentEditable)
        if (!isEditable) {
          event.preventDefault()
          if (window.innerWidth <= 840) {
            setMobileDrawerOpen(true)
          } else {
            searchInputRef.current?.focus()
          }
        }
      }

      if (event.key === 'Escape' && mobileDrawerOpen) {
        setMobileDrawerOpen(false)
      }
    }

    window.addEventListener('keydown', handleGlobalKeyDown)
    return () => window.removeEventListener('keydown', handleGlobalKeyDown)
  }, [mobileDrawerOpen])

  useEffect(() => {
    let cancelled = false
    setLoadError(null)
    setHighlightedRange(null)

    const cachedParser = parserCacheRef.current.get(selectedId)
    const cachedSamples = samplesByLang[selectedId]

    if (cachedParser && cachedSamples) {
      setParser(cachedParser)
      const defaultSample = cachedSamples[0]
      if (defaultSample) {
        setSelectedSampleName(defaultSample.name)
        setCode(defaultSample.content)
      }
      setLoadingGrammar(false)
      return () => {
        cancelled = true
      }
    }

    setLoadingGrammar(true)

    const parserPromise = cachedParser
      ? Promise.resolve(cachedParser)
      : loadParser(selectedId).then((mod) => {
          parserCacheRef.current.set(selectedId, mod.parser)
          return mod.parser
        })

    const samplesPromise = cachedSamples
      ? Promise.resolve(cachedSamples)
      : loadSamples(selectedId).then((loaded) => {
          setSamplesByLang((prev) => ({ ...prev, [selectedId]: loaded }))
          return loaded
        })

    Promise.all([parserPromise, samplesPromise])
      .then(([loadedParser, loadedSamples]) => {
        if (cancelled) return
        setParser(loadedParser)
        const defaultSample = loadedSamples[0]
        if (defaultSample) {
          setSelectedSampleName(defaultSample.name)
          setCode(defaultSample.content)
        }
        setLoadingGrammar(false)
      })
      .catch((error: unknown) => {
        if (cancelled) return
        const message = error instanceof Error ? error.message : 'Failed to load grammar.'
        setLoadError(message)
        setLoadingGrammar(false)
      })

    return () => {
      cancelled = true
    }
  }, [selectedId])

  const handleSelectLanguage = useCallback((nextId: string) => {
    setSelectedId(nextId)
    setMobilePane('editor')
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href)
      url.searchParams.set('lang', nextId)
      url.hash = ''
      window.history.pushState({}, '', url)
    }
  }, [])

  const handleSelectSample = useCallback(
    (sampleName: string) => {
      const next = activeSamples.find((sample) => sample.name === sampleName)
      if (!next) return
      setSelectedSampleName(next.name)
      setCode(next.content)
      setHighlightedRange(null)
    },
    [activeSamples],
  )

  const handleReset = useCallback(() => {
    if (!activeSample) return
    setCode(activeSample.content)
  }, [activeSample])

  const handleCopyCode = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopiedCode(true)
      window.setTimeout(() => setCopiedCode(false), 1600)
    } catch {
      // Clipboard may be unavailable.
    }
  }, [code])

  const handleParse = useCallback((result: ParseResult) => {
    setParseTree(result.tree)
    setParseTimeMs(result.parseTimeMs)
  }, [])

  const handleSelectRange = useCallback((range: HighlightRange) => {
    selectionNonceRef.current += 1
    setSelectionRequest({
      from: range.from,
      to: range.to,
      nonce: selectionNonceRef.current,
    })
    setMobilePane('editor')
  }, [])

  if (!activeGrammar) {
    return null
  }

  const themeOverrides =
    themeMode === 'light'
      ? [lightColorTheme, lightShadowTheme]
      : themeMode === 'dark'
        ? [darkColorTheme, darkShadowTheme]
        : []

  const formattedParseTime =
    parseTimeMs == null
      ? null
      : parseTimeMs < 0.1
        ? '<0.1 ms'
        : `${parseTimeMs.toFixed(parseTimeMs < 10 ? 2 : 1)} ms`

  return (
    <div {...stylex.props(styles.shell, ...themeOverrides)}>
      <header {...stylex.props(styles.header)}>
        <div {...stylex.props(styles.headerLeft)}>
          <button
            type="button"
            onClick={() => setMobileDrawerOpen(true)}
            aria-label="Open languages menu"
            aria-expanded={mobileDrawerOpen}
            {...stylex.props(styles.mobileMenuButton)}
          >
            <MenuIcon size="sm" />
            <span>{activeGrammar.name}</span>
          </button>

          <a href="/" {...stylex.props(styles.brandLink)}>
            <span {...stylex.props(styles.brandIconWrap)}>
              <BrandMarkIcon />
            </span>
            <span {...stylex.props(styles.brandTextGroup)}>
              <span {...stylex.props(styles.brandTitle)}>lezer-grammars</span>
              <span {...stylex.props(styles.brandCount)}>
                {grammars.length} {grammars.length === 1 ? 'grammar' : 'grammars'}
              </span>
            </span>
          </a>
        </div>

        <div {...stylex.props(styles.headerRight)}>
          <button
            type="button"
            onClick={() => setShowTreeDesktop((prev) => !prev)}
            aria-pressed={showTreeDesktop}
            {...stylex.props(styles.treeToggleDesktop, showTreeDesktop && styles.treeToggleActive)}
          >
            <TreeIcon size="sm" />
            <span>Syntax Tree</span>
          </button>

          <div role="group" aria-label="Color theme" {...stylex.props(styles.themeGroup)}>
            <button
              type="button"
              onClick={() => setThemeMode('light')}
              aria-label="Light theme"
              aria-pressed={themeMode === 'light'}
              title="Light theme"
              {...stylex.props(
                styles.themeButton,
                themeMode === 'light' && styles.themeButtonActive,
              )}
            >
              <SunIcon size="sm" />
            </button>
            <button
              type="button"
              onClick={() => setThemeMode('system')}
              aria-label="System theme"
              aria-pressed={themeMode === 'system'}
              title="System theme"
              {...stylex.props(
                styles.themeButton,
                themeMode === 'system' && styles.themeButtonActive,
              )}
            >
              <MonitorIcon size="sm" />
            </button>
            <button
              type="button"
              onClick={() => setThemeMode('dark')}
              aria-label="Dark theme"
              aria-pressed={themeMode === 'dark'}
              title="Dark theme"
              {...stylex.props(
                styles.themeButton,
                themeMode === 'dark' && styles.themeButtonActive,
              )}
            >
              <MoonIcon size="sm" />
            </button>
          </div>

          <a
            href="https://github.com/prosekit/lezer-grammars"
            target="_blank"
            rel="noreferrer"
            aria-label="View lezer-grammars on GitHub"
            title="GitHub repository"
            {...stylex.props(styles.githubLink)}
          >
            <GitHubIcon size="md" />
          </a>
        </div>
      </header>

      <div {...stylex.props(styles.workspace)}>
        <div {...stylex.props(styles.sidebarSlot)}>
          <LanguageSidebar
            grammars={grammars}
            selectedId={selectedId}
            onSelect={handleSelectLanguage}
            searchInputRef={searchInputRef}
          />
        </div>

        <main {...stylex.props(styles.main)}>
          <div {...stylex.props(styles.stageHeader)}>
            <div {...stylex.props(styles.langMeta)}>
              <div {...stylex.props(styles.langTitleRow)}>
                <h1 {...stylex.props(styles.langTitle)}>{activeGrammar.name}</h1>
                <span
                  {...stylex.props(
                    styles.originBadge,
                    activeGrammar.origin === 'custom' && styles.originBadgeCustom,
                  )}
                >
                  {activeGrammar.origin === 'custom'
                    ? 'Custom Lezer grammar'
                    : `Re-exports ${activeGrammar.upstream ?? '@lezer'}`}
                </span>
              </div>
              <p {...stylex.props(styles.langDesc)}>
                {activeGrammar.description}. Edit below to test live highlighting and tree parsing.
              </p>
            </div>

            <div {...stylex.props(styles.toolbar)}>
              {activeSamples.length > 1 && (
                <div {...stylex.props(styles.sampleSelectWrap)}>
                  <span {...stylex.props(styles.sampleSelectLabel)}>Sample</span>
                  <SamplePicker
                    samples={activeSamples}
                    selectedName={activeSample?.name ?? ''}
                    onSelect={handleSelectSample}
                  />
                </div>
              )}

              <button
                type="button"
                onClick={() => setLineWrapping((prev) => !prev)}
                aria-pressed={lineWrapping}
                title="Toggle line wrapping"
                {...stylex.props(styles.toolButton, lineWrapping && styles.toolButtonActive)}
              >
                <WrapIcon size="sm" />
                <span>Wrap</span>
              </button>

              <button
                type="button"
                onClick={handleReset}
                disabled={!isModified}
                title="Reset sample to original"
                {...stylex.props(styles.toolButton)}
              >
                <ResetIcon size="sm" />
                <span>Reset</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  void handleCopyCode()
                }}
                title="Copy editor contents"
                {...stylex.props(styles.toolButton, copiedCode && styles.toolButtonActive)}
              >
                {copiedCode ? <CheckIcon size="sm" /> : <CopyIcon size="sm" />}
                <span>{copiedCode ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          </div>

          <InstallBar grammar={activeGrammar} />

          <div role="tablist" aria-label="Workspace view" {...stylex.props(styles.mobileTabs)}>
            <button
              type="button"
              role="tab"
              aria-selected={mobilePane === 'editor'}
              onClick={() => setMobilePane('editor')}
              {...stylex.props(
                styles.mobileTabButton,
                mobilePane === 'editor' && styles.mobileTabButtonActive,
              )}
            >
              <span>Editor</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mobilePane === 'tree'}
              onClick={() => setMobilePane('tree')}
              {...stylex.props(
                styles.mobileTabButton,
                mobilePane === 'tree' && styles.mobileTabButtonActive,
              )}
            >
              <TreeIcon size="sm" />
              <span>
                Syntax Tree
                {treeSummary ? ` (${treeSummary.totalNodes})` : ''}
              </span>
            </button>
          </div>

          {loadError && (
            <div role="alert" {...stylex.props(styles.errorBanner)}>
              {loadError}
            </div>
          )}

          <div {...stylex.props(styles.splitArea)}>
            <div
              {...stylex.props(
                styles.editorPane,
                mobilePane !== 'editor' && styles.paneHiddenOnTablet,
              )}
            >
              {loadingGrammar && (
                <div role="status" aria-live="polite" {...stylex.props(styles.loadingBanner)}>
                  Loading {activeGrammar.name}…
                </div>
              )}
              <CodeEditor
                value={code}
                languageId={activeGrammar.id}
                languageName={activeGrammar.name}
                parser={parser}
                lineWrapping={lineWrapping}
                highlightedRange={highlightedRange}
                selectionRequest={selectionRequest}
                onChange={setCode}
                onParse={handleParse}
                onCursorChange={setCursorInfo}
              />
            </div>

            <div
              {...stylex.props(
                styles.inspectorPane,
                !showTreeDesktop && styles.inspectorHiddenDesktop,
                mobilePane !== 'tree' && styles.paneHiddenOnTablet,
              )}
            >
              <TreeInspector
                summary={treeSummary}
                parseTimeMs={parseTimeMs}
                cursorPos={cursorInfo.pos}
                onHoverRange={setHighlightedRange}
                onSelectRange={handleSelectRange}
              />
            </div>
          </div>

          <footer aria-label="Editor status" {...stylex.props(styles.statusBar)}>
            <nav aria-label="Syntax tree path at cursor" {...stylex.props(styles.breadcrumbs)}>
              {breadcrumbs.length === 0 ? (
                <span>{activeSample?.name ?? activeGrammar.packageName}</span>
              ) : (
                breadcrumbs.map((segment, index) => {
                  const isLast = index === breadcrumbs.length - 1
                  return (
                    <span key={segment.id} {...stylex.props(styles.breadcrumbItem)}>
                      {index > 0 && <ChevronRightIcon size="sm" />}
                      <button
                        type="button"
                        onMouseEnter={() => {
                          setHighlightedRange({ from: segment.from, to: segment.to })
                        }}
                        onMouseLeave={() => setHighlightedRange(null)}
                        onClick={() => {
                          handleSelectRange({ from: segment.from, to: segment.to })
                        }}
                        {...stylex.props(
                          styles.breadcrumbButton,
                          isLast && styles.breadcrumbCurrent,
                          segment.isError && styles.breadcrumbError,
                        )}
                      >
                        {segment.name}
                      </button>
                    </span>
                  )
                })
              )}
            </nav>

            <div {...stylex.props(styles.statusMetrics)}>
              {treeSummary && (
                <span
                  {...stylex.props(
                    treeSummary.errorCount > 0 ? styles.statusErrorPill : styles.statusValidPill,
                  )}
                >
                  {treeSummary.errorCount === 0
                    ? `${treeSummary.totalNodes} nodes`
                    : `${treeSummary.errorCount} ${treeSummary.errorCount === 1 ? 'error' : 'errors'}`}
                </span>
              )}
              {formattedParseTime && <span>{formattedParseTime}</span>}
              <span>
                Ln {cursorInfo.line}, Col {cursorInfo.col}
              </span>
            </div>
          </footer>
        </main>
      </div>

      {mobileDrawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Choose a language"
          {...stylex.props(styles.drawerBackdrop)}
        >
          <LanguageSidebar
            grammars={grammars}
            selectedId={selectedId}
            onSelect={handleSelectLanguage}
            onCloseMobile={() => setMobileDrawerOpen(false)}
            isMobileDrawer
          />
          <button
            type="button"
            aria-label="Dismiss language menu"
            onClick={() => setMobileDrawerOpen(false)}
            {...stylex.props(styles.drawerDismissArea)}
          />
        </div>
      )}
    </div>
  )
}
