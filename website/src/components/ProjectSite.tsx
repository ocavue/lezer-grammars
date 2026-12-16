import type { Parser, Tree } from '@lezer/common'
import * as stylex from '@stylexjs/stylex'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  defaultGrammarId,
  type GrammarMeta,
  type GrammarSample,
  grammars,
  initialSamples,
  loadParser,
  loadSamples,
} from 'virtual:lezer-grammars'

import { buildTreeSummary, getCursorBreadcrumbs } from '../editor/parse-tree.ts'
import type { HighlightedLine } from '../editor/static-highlight.ts'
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
import { FeaturesSection } from './FeaturesSection.tsx'
import {
  ArrowRightIcon,
  BrandMarkIcon,
  CheckIcon,
  ChevronRightIcon,
  CopyIcon,
  ExternalLinkIcon,
  GitHubIcon,
  MonitorIcon,
  MoonIcon,
  ResetIcon,
  SearchIcon,
  SunIcon,
  TerminalIcon,
  TreeIcon,
  WrapIcon,
} from './Icons.tsx'
import { LanguageCommandModal } from './LanguageCommandModal.tsx'
import { LanguageGallery } from './LanguageGallery.tsx'
import { QuickStartSection, type QuickStartSnippet } from './QuickStartSection.tsx'
import { SamplePicker } from './SamplePicker.tsx'
import { TreeInspector } from './TreeInspector.tsx'

type ThemeMode = 'system' | 'light' | 'dark'
type MobilePane = 'editor' | 'tree'

interface ProjectSiteProps {
  previews: Readonly<Record<string, readonly HighlightedLine[]>>
  quickStartSnippets: readonly QuickStartSnippet[]
}

const THEME_STORAGE_KEY = 'lezer-grammars-theme'
const HOVER_FINE = '@media (hover: hover) and (pointer: fine)'
const REDUCED_MOTION = '@media (prefers-reduced-motion: reduce)'
const TABLET = '@media (max-width: 1024px)'
const MOBILE = '@media (max-width: 720px)'

const FEATURED_ORDER = [
  'javascript',
  'rust',
  'go',
  'toml',
  'dockerfile',
  'markdown',
  'sass',
  'cpp',
  'html',
]

const styles = stylex.create({
  page: {
    position: 'relative',
    minHeight: '100dvh',
    backgroundColor: colors.bgCanvas,
    color: colors.textPrimary,
    fontFamily: typography.fontSans,
    overflowX: 'clip',
  },
  atmosphere: {
    position: 'absolute',
    top: spacing.s0,
    left: spacing.s0,
    right: spacing.s0,
    height: spacing.atmosphereHeight,
    backgroundImage: `${colors.heroGlowPrimary}, ${colors.heroGlowSecondary}`,
    pointerEvents: 'none',
    zIndex: 0,
  },
  dotGrid: {
    position: 'absolute',
    top: spacing.s0,
    left: spacing.s0,
    right: spacing.s0,
    height: spacing.dotGridHeight,
    backgroundImage: colors.bgDotGrid,
    backgroundSize: `${spacing.dotGridSize} ${spacing.dotGridSize}`,
    maskImage: 'linear-gradient(to bottom, black 0%, transparent 100%)',
    WebkitMaskImage: 'linear-gradient(to bottom, black 0%, transparent 100%)',
    opacity: 0.7,
    pointerEvents: 'none',
    zIndex: 0,
  },
  navOuter: {
    position: 'sticky',
    top: spacing.s0,
    zIndex: 40,
    backgroundColor: colors.bgGlass,
    backdropFilter: 'blur(14px)',
    WebkitBackdropFilter: 'blur(14px)',
    borderBottomWidth: spacing.borderWidth,
    borderBottomStyle: 'solid',
    borderBottomColor: colors.borderSubtle,
  },
  navInner: {
    maxWidth: spacing.containerMax,
    marginLeft: 'auto',
    marginRight: 'auto',
    height: spacing.navHeight,
    paddingLeft: spacing.s12,
    paddingRight: spacing.s12,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.s6,
    [MOBILE]: {
      paddingLeft: spacing.s8,
      paddingRight: spacing.s8,
      gap: spacing.s4,
    },
  },
  brandLink: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: spacing.s4,
    color: colors.textPrimary,
    textDecoration: 'none',
    flexShrink: 0,
    ':focus-visible': {
      outline: 'none',
      boxShadow: shadows.focusRing,
      borderRadius: radii.sm,
    },
  },
  brandBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: spacing.s14,
    height: spacing.s14,
    borderRadius: radii.md,
    backgroundColor: colors.bgAccentSubtle,
    color: colors.textAccent,
    borderWidth: spacing.borderWidth,
    borderStyle: 'solid',
    borderColor: colors.borderAccent,
  },
  brandName: {
    fontFamily: typography.fontMono,
    fontSize: typography.sizeBase,
    fontWeight: typography.weightSemibold,
    letterSpacing: typography.trackingTight,
    whiteSpace: 'nowrap',
  },
  navLinks: {
    display: 'flex',
    alignItems: 'center',
    gap: spacing.s2,
    [TABLET]: {
      display: 'none',
    },
  },
  navLink: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: spacing.s3,
    paddingTop: spacing.s3,
    paddingBottom: spacing.s3,
    paddingLeft: spacing.s5,
    paddingRight: spacing.s5,
    borderRadius: radii.md,
    color: colors.textSecondary,
    fontSize: typography.sizeSm,
    fontWeight: typography.weightMedium,
    textDecoration: 'none',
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
  navCount: {
    fontFamily: typography.fontMono,
    fontSize: typography.size2xs,
    color: colors.textAccent,
    backgroundColor: colors.bgAccentSubtle,
    paddingTop: spacing.s1,
    paddingBottom: spacing.s1,
    paddingLeft: spacing.s3,
    paddingRight: spacing.s3,
    borderRadius: radii.full,
  },
  navActions: {
    display: 'flex',
    alignItems: 'center',
    gap: spacing.s4,
    flexShrink: 0,
  },
  cmdButton: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: spacing.s4,
    height: spacing.touchTarget,
    paddingLeft: spacing.s5,
    paddingRight: spacing.s4,
    borderWidth: spacing.borderWidth,
    borderStyle: 'solid',
    borderColor: colors.borderDefault,
    borderRadius: radii.md,
    backgroundColor: colors.bgSurface,
    color: colors.textSecondary,
    fontFamily: typography.fontSans,
    fontSize: typography.sizeXs,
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
    ':focus-visible': {
      outline: 'none',
      boxShadow: shadows.focusRing,
    },
    [MOBILE]: {
      display: 'none',
    },
  },
  kbd: {
    fontFamily: typography.fontMono,
    fontSize: typography.size2xs,
    color: colors.textTertiary,
    backgroundColor: colors.bgSurfaceSubtle,
    borderWidth: spacing.borderWidth,
    borderStyle: 'solid',
    borderColor: colors.borderSubtle,
    borderRadius: radii.xs,
    paddingTop: spacing.s1,
    paddingBottom: spacing.s1,
    paddingLeft: spacing.s2,
    paddingRight: spacing.s2,
    lineHeight: typography.leadingTight,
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
  githubIconLink: {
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
  main: {
    position: 'relative',
    zIndex: 1,
  },
  heroSection: {
    maxWidth: spacing.containerMax,
    marginLeft: 'auto',
    marginRight: 'auto',
    paddingTop: spacing.s32,
    paddingBottom: spacing.s20,
    paddingLeft: spacing.s12,
    paddingRight: spacing.s12,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
    [MOBILE]: {
      paddingTop: spacing.s24,
      paddingBottom: spacing.s16,
      paddingLeft: spacing.s8,
      paddingRight: spacing.s8,
    },
  },
  eyebrowPill: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: spacing.s4,
    paddingTop: spacing.s2,
    paddingBottom: spacing.s2,
    paddingLeft: spacing.s5,
    paddingRight: spacing.s6,
    borderRadius: radii.full,
    backgroundColor: colors.bgSurface,
    borderWidth: spacing.borderWidth,
    borderStyle: 'solid',
    borderColor: colors.borderDefault,
    boxShadow: shadows.xs,
    color: colors.textSecondary,
    fontSize: typography.sizeXs,
    fontWeight: typography.weightMedium,
    textDecoration: 'none',
    marginBottom: spacing.s12,
    transitionProperty: 'border-color, color, transform',
    transitionDuration: {
      default: motion.durationFast,
      [REDUCED_MOTION]: motion.durationInstant,
    },
    transitionTimingFunction: motion.easeOut,
    ':hover': {
      [HOVER_FINE]: {
        borderColor: colors.borderAccent,
        color: colors.textPrimary,
      },
    },
    ':focus-visible': {
      outline: 'none',
      boxShadow: shadows.focusRing,
    },
  },
  pulseDot: {
    width: spacing.pulseDotSize,
    height: spacing.pulseDotSize,
    borderRadius: radii.full,
    backgroundColor: colors.textSuccess,
    flexShrink: 0,
  },
  heroHeadline: {
    margin: spacing.s0,
    maxWidth: spacing.heroMax,
    fontFamily: typography.fontDisplay,
    fontSize: typography.sizeHero,
    fontWeight: typography.weightBold,
    letterSpacing: typography.trackingDisplay,
    lineHeight: typography.leadingHero,
    color: colors.textPrimary,
  },
  heroSerifAccent: {
    fontFamily: typography.fontSerif,
    fontSize: typography.sizeHeroSerif,
    fontStyle: 'italic',
    fontWeight: typography.weightRegular,
    letterSpacing: typography.trackingNormal,
    backgroundImage: colors.gradientHeadline,
    backgroundClip: 'text',
    WebkitBackgroundClip: 'text',
    color: 'transparent',
    paddingRight: spacing.s2,
  },
  heroSubtitle: {
    marginTop: spacing.s10,
    marginBottom: spacing.s0,
    maxWidth: spacing.heroMax,
    fontSize: typography.sizeSubtitle,
    lineHeight: typography.leadingRelaxed,
    color: colors.textSecondary,
    [MOBILE]: {
      fontSize: typography.sizeBase,
    },
  },
  heroActions: {
    marginTop: spacing.s14,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: spacing.s5,
  },
  primaryCta: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: spacing.s3,
    height: spacing.ctaHeight,
    paddingLeft: spacing.s10,
    paddingRight: spacing.s10,
    borderRadius: radii.full,
    backgroundColor: colors.accent,
    color: colors.textInverse,
    fontFamily: typography.fontSans,
    fontSize: typography.sizeSm,
    fontWeight: typography.weightSemibold,
    textDecoration: 'none',
    boxShadow: shadows.sm,
    transitionProperty: 'background-color, transform, box-shadow',
    transitionDuration: {
      default: motion.durationFast,
      [REDUCED_MOTION]: motion.durationInstant,
    },
    transitionTimingFunction: motion.easeOut,
    ':hover': {
      [HOVER_FINE]: {
        backgroundColor: colors.accentHover,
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
  installPill: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: spacing.s4,
    height: spacing.ctaHeight,
    paddingLeft: spacing.s7,
    paddingRight: spacing.s6,
    borderRadius: radii.full,
    backgroundColor: colors.bgSurface,
    borderWidth: spacing.borderWidth,
    borderStyle: 'solid',
    borderColor: colors.borderDefault,
    color: colors.textPrimary,
    fontFamily: typography.fontMono,
    fontSize: typography.sizeXs,
    cursor: 'pointer',
    boxShadow: shadows.xs,
    transitionProperty: 'border-color, background-color, transform',
    transitionDuration: {
      default: motion.durationFast,
      [REDUCED_MOTION]: motion.durationInstant,
    },
    transitionTimingFunction: motion.easeOut,
    ':hover': {
      [HOVER_FINE]: {
        borderColor: colors.borderStrong,
        backgroundColor: colors.bgCardHover,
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
  installPillCopied: {
    borderColor: colors.borderAccent,
    color: colors.textAccent,
    backgroundColor: colors.bgAccentSubtle,
  },
  installIcon: {
    color: colors.textTertiary,
    display: 'inline-flex',
    alignItems: 'center',
  },
  secondaryCta: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: spacing.s3,
    height: spacing.ctaHeight,
    paddingLeft: spacing.s8,
    paddingRight: spacing.s8,
    borderRadius: radii.full,
    backgroundColor: 'transparent',
    borderWidth: spacing.borderWidth,
    borderStyle: 'solid',
    borderColor: colors.borderDefault,
    color: colors.textSecondary,
    fontFamily: typography.fontSans,
    fontSize: typography.sizeSm,
    fontWeight: typography.weightMedium,
    textDecoration: 'none',
    transitionProperty: 'border-color, background-color, color, transform',
    transitionDuration: {
      default: motion.durationFast,
      [REDUCED_MOTION]: motion.durationInstant,
    },
    transitionTimingFunction: motion.easeOut,
    ':hover': {
      [HOVER_FINE]: {
        backgroundColor: colors.bgHover,
        borderColor: colors.borderStrong,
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
  showcaseSection: {
    maxWidth: spacing.containerMax,
    marginLeft: 'auto',
    marginRight: 'auto',
    paddingLeft: spacing.s12,
    paddingRight: spacing.s12,
    paddingBottom: spacing.s16,
    scrollMarginTop: spacing.s32,
    [MOBILE]: {
      paddingLeft: spacing.s6,
      paddingRight: spacing.s6,
    },
  },
  ribbonRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.s4,
    marginBottom: spacing.s6,
  },
  ribbonScroll: {
    display: 'flex',
    alignItems: 'center',
    gap: spacing.s2,
    overflowX: 'auto',
    scrollbarWidth: 'none',
    minWidth: 0,
    flex: 1,
    '::-webkit-scrollbar': {
      display: 'none',
    },
  },
  langChip: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: spacing.s2,
    height: spacing.touchTarget,
    paddingLeft: spacing.s6,
    paddingRight: spacing.s6,
    borderRadius: radii.full,
    borderWidth: spacing.borderWidth,
    borderStyle: 'solid',
    borderColor: colors.borderSubtle,
    backgroundColor: colors.bgSurface,
    color: colors.textSecondary,
    fontFamily: typography.fontSans,
    fontSize: typography.sizeXs,
    fontWeight: typography.weightMedium,
    whiteSpace: 'nowrap',
    cursor: 'pointer',
    flexShrink: 0,
    transitionProperty: 'background-color, color, border-color, transform',
    transitionDuration: {
      default: motion.durationFast,
      [REDUCED_MOTION]: motion.durationInstant,
    },
    transitionTimingFunction: motion.easeOut,
    ':hover': {
      [HOVER_FINE]: {
        backgroundColor: colors.bgHover,
        borderColor: colors.borderDefault,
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
  langChipActive: {
    backgroundColor: colors.bgAccentSubtle,
    borderColor: colors.borderAccent,
    color: colors.textAccent,
    fontWeight: typography.weightSemibold,
    ':hover': {
      [HOVER_FINE]: {
        backgroundColor: colors.bgAccentHover,
        borderColor: colors.borderAccent,
        color: colors.textAccent,
      },
    },
  },
  allLanguagesButton: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: spacing.s3,
    height: spacing.touchTarget,
    paddingLeft: spacing.s6,
    paddingRight: spacing.s5,
    borderRadius: radii.full,
    borderWidth: spacing.borderWidth,
    borderStyle: 'solid',
    borderColor: colors.borderDefault,
    backgroundColor: colors.bgSurface,
    color: colors.textPrimary,
    fontFamily: typography.fontSans,
    fontSize: typography.sizeXs,
    fontWeight: typography.weightMedium,
    whiteSpace: 'nowrap',
    cursor: 'pointer',
    flexShrink: 0,
    boxShadow: shadows.xs,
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
      boxShadow: shadows.focusRing,
    },
  },
  windowFrame: {
    backgroundColor: colors.bgSurface,
    borderWidth: spacing.borderWidth,
    borderStyle: 'solid',
    borderColor: colors.borderDefault,
    borderRadius: radii.xl,
    boxShadow: shadows.showcase,
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
  },
  windowChrome: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing.s4,
    paddingTop: spacing.s5,
    paddingBottom: spacing.s5,
    paddingLeft: spacing.s8,
    paddingRight: spacing.s8,
    backgroundColor: colors.bgSurfaceSubtle,
    borderBottomWidth: spacing.borderWidth,
    borderBottomStyle: 'solid',
    borderBottomColor: colors.borderSubtle,
    [MOBILE]: {
      paddingLeft: spacing.s5,
      paddingRight: spacing.s5,
    },
  },
  chromeLeft: {
    display: 'flex',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.s4,
    minWidth: 0,
  },
  trafficLights: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: spacing.s3,
    marginRight: spacing.s2,
    [MOBILE]: {
      display: 'none',
    },
  },
  dot: {
    width: spacing.dotSize,
    height: spacing.dotSize,
    borderRadius: radii.full,
  },
  dotRed: { backgroundColor: colors.dotRed },
  dotYellow: { backgroundColor: colors.dotYellow },
  dotGreen: { backgroundColor: colors.dotGreen },
  activeLangTitle: {
    fontFamily: typography.fontDisplay,
    fontSize: typography.sizeBase,
    fontWeight: typography.weightSemibold,
    letterSpacing: typography.trackingTight,
    color: colors.textPrimary,
  },
  originTag: {
    fontFamily: typography.fontMono,
    fontSize: typography.size2xs,
    color: colors.textSecondary,
    backgroundColor: colors.bgSurface,
    borderWidth: spacing.borderWidth,
    borderStyle: 'solid',
    borderColor: colors.borderSubtle,
    paddingTop: spacing.s1,
    paddingBottom: spacing.s1,
    paddingLeft: spacing.s3,
    paddingRight: spacing.s3,
    borderRadius: radii.full,
    [MOBILE]: {
      display: 'none',
    },
  },
  originTagCustom: {
    color: colors.textAccent,
    backgroundColor: colors.bgAccentSubtle,
    borderColor: colors.borderAccent,
  },
  chromeRight: {
    display: 'flex',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.s3,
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
  treeToggleDesktop: {
    [TABLET]: {
      display: 'none',
    },
  },
  mobileTabs: {
    display: 'none',
    alignItems: 'center',
    gap: spacing.s2,
    paddingTop: spacing.s3,
    paddingBottom: spacing.s3,
    paddingLeft: spacing.s5,
    paddingRight: spacing.s5,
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
  splitBody: {
    display: 'flex',
    height: spacing.showcaseHeight,
    minHeight: spacing.editorMinHeight,
    position: 'relative',
    overflow: 'hidden',
    [MOBILE]: {
      height: spacing.showcaseHeightMobile,
    },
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
  loadingBadge: {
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
  windowFooter: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing.s4,
    minHeight: spacing.statusBarHeight,
    paddingTop: spacing.s3,
    paddingBottom: spacing.s3,
    paddingLeft: spacing.s8,
    paddingRight: spacing.s8,
    backgroundColor: colors.bgSurfaceSubtle,
    borderTopWidth: spacing.borderWidth,
    borderTopStyle: 'solid',
    borderTopColor: colors.borderSubtle,
    fontFamily: typography.fontMono,
    fontSize: typography.size2xs,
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
    flex: '1 1 auto',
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
  footerRight: {
    display: 'flex',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.s4,
    flexShrink: 0,
  },
  statusValid: {
    color: colors.textSuccess,
    fontWeight: typography.weightMedium,
  },
  statusError: {
    color: colors.textError,
    fontWeight: typography.weightMedium,
  },
  importChip: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: spacing.s3,
    paddingTop: spacing.s2,
    paddingBottom: spacing.s2,
    paddingLeft: spacing.s4,
    paddingRight: spacing.s4,
    borderWidth: spacing.borderWidth,
    borderStyle: 'solid',
    borderColor: colors.borderDefault,
    borderRadius: radii.sm,
    backgroundColor: colors.bgSurface,
    color: colors.textSecondary,
    fontFamily: typography.fontMono,
    fontSize: typography.size2xs,
    cursor: 'pointer',
    transitionProperty: 'border-color, color, background-color',
    transitionDuration: {
      default: motion.durationFast,
      [REDUCED_MOTION]: motion.durationInstant,
    },
    transitionTimingFunction: motion.easeOut,
    ':hover': {
      [HOVER_FINE]: {
        borderColor: colors.borderStrong,
        color: colors.textPrimary,
      },
    },
    ':focus-visible': {
      outline: 'none',
      boxShadow: shadows.focusRing,
    },
    [MOBILE]: {
      display: 'none',
    },
  },
  sourceLink: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: spacing.s2,
    color: colors.textSecondary,
    textDecoration: 'none',
    ':hover': {
      [HOVER_FINE]: {
        color: colors.textPrimary,
      },
    },
    ':focus-visible': {
      outline: 'none',
      boxShadow: shadows.focusRing,
      borderRadius: radii.xs,
    },
  },
  siteFooter: {
    borderTopWidth: spacing.borderWidth,
    borderTopStyle: 'solid',
    borderTopColor: colors.borderSubtle,
    backgroundColor: colors.bgSurface,
  },
  siteFooterInner: {
    maxWidth: spacing.containerMax,
    marginLeft: 'auto',
    marginRight: 'auto',
    paddingTop: spacing.s20,
    paddingBottom: spacing.s20,
    paddingLeft: spacing.s12,
    paddingRight: spacing.s12,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing.s8,
    [MOBILE]: {
      paddingLeft: spacing.s8,
      paddingRight: spacing.s8,
    },
  },
  footerBrand: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing.s2,
  },
  footerTagline: {
    margin: spacing.s0,
    fontSize: typography.sizeXs,
    color: colors.textTertiary,
  },
  footerLinks: {
    display: 'flex',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.s8,
  },
  footerNavLink: {
    fontSize: typography.sizeXs,
    fontWeight: typography.weightMedium,
    color: colors.textSecondary,
    textDecoration: 'none',
    transitionProperty: 'color',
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
      borderRadius: radii.xs,
    },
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
    // Ignore storage failures.
  }
  return 'system'
}

function selectRibbonGrammars(
  allGrammars: readonly GrammarMeta[],
  selectedId: string,
): GrammarMeta[] {
  const byId = new Map(allGrammars.map((item) => [item.id, item]))
  const picked: GrammarMeta[] = []
  const seen = new Set<string>()

  for (const id of FEATURED_ORDER) {
    const found = byId.get(id)
    if (found && !seen.has(found.id)) {
      picked.push(found)
      seen.add(found.id)
    }
  }

  for (const item of allGrammars) {
    if (picked.length >= 9) break
    if (!seen.has(item.id)) {
      picked.push(item)
      seen.add(item.id)
    }
  }

  if (!seen.has(selectedId)) {
    const active = byId.get(selectedId)
    if (active) {
      picked.unshift(active)
    }
  }

  return picked
}

export function ProjectSite({ previews, quickStartSnippets }: ProjectSiteProps) {
  const [selectedId, setSelectedId] = useState<string>(defaultGrammarId)
  const [themeMode, setThemeMode] = useState<ThemeMode>('system')
  const [commandOpen, setCommandOpen] = useState(false)
  const [showTreeDesktop, setShowTreeDesktop] = useState(true)
  const [mobilePane, setMobilePane] = useState<MobilePane>('editor')
  const [lineWrapping, setLineWrapping] = useState(false)
  const [copiedHeroInstall, setCopiedHeroInstall] = useState(false)
  const [copiedCode, setCopiedCode] = useState(false)
  const [copiedImport, setCopiedImport] = useState(false)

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
  const selectionNonceRef = useRef(0)
  const showcaseRef = useRef<HTMLElement | null>(null)

  const activeGrammar = useMemo(
    () => grammars.find((grammar) => grammar.id === selectedId) ?? grammars[0],
    [selectedId],
  )

  const ribbonGrammars = useMemo(() => selectRibbonGrammars(grammars, selectedId), [selectedId])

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
        setCommandOpen((prev) => !prev)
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
          setCommandOpen(true)
        }
      }
    }

    window.addEventListener('keydown', handleGlobalKeyDown)
    return () => window.removeEventListener('keydown', handleGlobalKeyDown)
  }, [])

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

  const handleSelectLanguage = useCallback((nextId: string, scrollToShowcase = false) => {
    setSelectedId(nextId)
    setMobilePane('editor')
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href)
      url.searchParams.set('lang', nextId)
      url.hash = ''
      window.history.pushState({}, '', url)
    }
    if (scrollToShowcase) {
      showcaseRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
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

  const handleCopyText = useCallback(async (text: string, onSet: (value: boolean) => void) => {
    try {
      await navigator.clipboard.writeText(text)
      onSet(true)
      window.setTimeout(() => onSet(false), 1600)
    } catch {
      // Clipboard may be unavailable.
    }
  }, [])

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

  const importSnippet = `import { parser } from '${activeGrammar.importPath}'`

  return (
    <div {...stylex.props(styles.page, ...themeOverrides)}>
      <div aria-hidden="true" {...stylex.props(styles.atmosphere)} />
      <div aria-hidden="true" {...stylex.props(styles.dotGrid)} />

      <header {...stylex.props(styles.navOuter)}>
        <div {...stylex.props(styles.navInner)}>
          <a href="/" {...stylex.props(styles.brandLink)}>
            <span {...stylex.props(styles.brandBadge)}>
              <BrandMarkIcon />
            </span>
            <span {...stylex.props(styles.brandName)}>lezer-grammars</span>
          </a>

          <nav aria-label="Primary navigation" {...stylex.props(styles.navLinks)}>
            <a href="#showcase" {...stylex.props(styles.navLink)}>
              Showcase
            </a>
            <a href="#features" {...stylex.props(styles.navLink)}>
              Features
            </a>
            <a href="#languages" {...stylex.props(styles.navLink)}>
              <span>Languages</span>
              <span {...stylex.props(styles.navCount)}>{grammars.length}</span>
            </a>
            <a href="#quickstart" {...stylex.props(styles.navLink)}>
              Quick Start
            </a>
          </nav>

          <div {...stylex.props(styles.navActions)}>
            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              aria-label="Search languages"
              {...stylex.props(styles.cmdButton)}
            >
              <SearchIcon size="sm" />
              <span>Languages…</span>
              <kbd {...stylex.props(styles.kbd)}>⌘K</kbd>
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
              {...stylex.props(styles.githubIconLink)}
            >
              <GitHubIcon size="md" />
            </a>
          </div>
        </div>
      </header>

      <main {...stylex.props(styles.main)}>
        <section aria-labelledby="hero-heading" {...stylex.props(styles.heroSection)}>
          <a href="#languages" {...stylex.props(styles.eyebrowPill)}>
            <span {...stylex.props(styles.pulseDot)} />
            <span>{grammars.length} languages available · Built for 100+</span>
            <ArrowRightIcon size="sm" />
          </a>

          <h1 id="hero-heading" {...stylex.props(styles.heroHeadline)}>
            Incremental grammars
            <br />
            for <span {...stylex.props(styles.heroSerifAccent)}>every language.</span>
          </h1>

          <p {...stylex.props(styles.heroSubtitle)}>
            A curated collection of lightweight, error-tolerant Lezer parsers, one npm package per
            language. Drop-in syntax highlighting and concrete syntax trees for CodeMirror,
            ProseMirror, and modern web editors.
          </p>

          <div {...stylex.props(styles.heroActions)}>
            <a href="#languages" {...stylex.props(styles.primaryCta)}>
              <span>Explore {grammars.length} Languages</span>
              <ArrowRightIcon size="sm" />
            </a>

            <button
              type="button"
              onClick={() => {
                void handleCopyText('npm install lezer-grammars', setCopiedHeroInstall)
              }}
              aria-label="Copy npm install command"
              {...stylex.props(styles.installPill, copiedHeroInstall && styles.installPillCopied)}
            >
              <span {...stylex.props(styles.installIcon)}>
                <TerminalIcon size="sm" />
              </span>
              <span>npm install lezer-grammars</span>
              {copiedHeroInstall ? <CheckIcon size="sm" /> : <CopyIcon size="sm" />}
            </button>

            <a
              href="https://github.com/prosekit/lezer-grammars"
              target="_blank"
              rel="noreferrer"
              {...stylex.props(styles.secondaryCta)}
            >
              <GitHubIcon size="sm" />
              <span>GitHub</span>
            </a>
          </div>
        </section>

        <section
          id="showcase"
          ref={showcaseRef}
          aria-label="Interactive syntax highlighting showcase"
          {...stylex.props(styles.showcaseSection)}
        >
          <div {...stylex.props(styles.ribbonRow)}>
            <div
              role="tablist"
              aria-label="Featured languages"
              {...stylex.props(styles.ribbonScroll)}
            >
              {ribbonGrammars.map((grammar) => {
                const isSelected = grammar.id === selectedId
                return (
                  <button
                    key={grammar.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => handleSelectLanguage(grammar.id)}
                    {...stylex.props(styles.langChip, isSelected && styles.langChipActive)}
                  >
                    {grammar.name}
                  </button>
                )
              })}
            </div>

            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              {...stylex.props(styles.allLanguagesButton)}
            >
              <SearchIcon size="sm" />
              <span>All {grammars.length}</span>
            </button>
          </div>

          <div {...stylex.props(styles.windowFrame)}>
            <div {...stylex.props(styles.windowChrome)}>
              <div {...stylex.props(styles.chromeLeft)}>
                <span aria-hidden="true" {...stylex.props(styles.trafficLights)}>
                  <span {...stylex.props(styles.dot, styles.dotRed)} />
                  <span {...stylex.props(styles.dot, styles.dotYellow)} />
                  <span {...stylex.props(styles.dot, styles.dotGreen)} />
                </span>

                <span {...stylex.props(styles.activeLangTitle)}>{activeGrammar.name}</span>

                <span
                  {...stylex.props(
                    styles.originTag,
                    activeGrammar.origin === 'custom' && styles.originTagCustom,
                  )}
                >
                  {activeGrammar.origin === 'custom'
                    ? 'Custom grammar'
                    : (activeGrammar.upstream ?? '@lezer')}
                </span>

                {activeSamples.length > 1 && (
                  <SamplePicker
                    samples={activeSamples}
                    selectedName={activeSample?.name ?? ''}
                    onSelect={handleSelectSample}
                  />
                )}
              </div>

              <div {...stylex.props(styles.chromeRight)}>
                <button
                  type="button"
                  onClick={() => setShowTreeDesktop((prev) => !prev)}
                  aria-pressed={showTreeDesktop}
                  {...stylex.props(
                    styles.toolButton,
                    styles.treeToggleDesktop,
                    showTreeDesktop && styles.toolButtonActive,
                  )}
                >
                  <TreeIcon size="sm" />
                  <span>Syntax Tree</span>
                </button>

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
                    void handleCopyText(code, setCopiedCode)
                  }}
                  title="Copy editor code"
                  {...stylex.props(styles.toolButton, copiedCode && styles.toolButtonActive)}
                >
                  {copiedCode ? <CheckIcon size="sm" /> : <CopyIcon size="sm" />}
                  <span>{copiedCode ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </div>

            <div role="tablist" aria-label="Showcase view" {...stylex.props(styles.mobileTabs)}>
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

            <div {...stylex.props(styles.splitBody)}>
              <div
                {...stylex.props(
                  styles.editorPane,
                  mobilePane !== 'editor' && styles.paneHiddenOnTablet,
                )}
              >
                {loadingGrammar && (
                  <div role="status" aria-live="polite" {...stylex.props(styles.loadingBadge)}>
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

            <div {...stylex.props(styles.windowFooter)}>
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

              <div {...stylex.props(styles.footerRight)}>
                {treeSummary && (
                  <span
                    {...stylex.props(
                      treeSummary.errorCount > 0 ? styles.statusError : styles.statusValid,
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

                <button
                  type="button"
                  onClick={() => {
                    void handleCopyText(importSnippet, setCopiedImport)
                  }}
                  title="Copy import statement"
                  {...stylex.props(styles.importChip)}
                >
                  <span>{copiedImport ? 'Copied import' : importSnippet}</span>
                  {copiedImport ? <CheckIcon size="sm" /> : <CopyIcon size="sm" />}
                </button>

                <a
                  href={activeGrammar.githubPath}
                  target="_blank"
                  rel="noreferrer"
                  {...stylex.props(styles.sourceLink)}
                >
                  <span>Source</span>
                  <ExternalLinkIcon size="sm" />
                </a>
              </div>
            </div>
          </div>
        </section>

        <FeaturesSection />

        <LanguageGallery
          grammars={grammars}
          previews={previews}
          selectedId={selectedId}
          onSelectLanguage={(id) => handleSelectLanguage(id, true)}
        />

        <QuickStartSection activeGrammar={activeGrammar} snippets={quickStartSnippets} />
      </main>

      <footer {...stylex.props(styles.siteFooter)}>
        <div {...stylex.props(styles.siteFooterInner)}>
          <div {...stylex.props(styles.footerBrand)}>
            <a href="/" {...stylex.props(styles.brandLink)}>
              <span {...stylex.props(styles.brandBadge)}>
                <BrandMarkIcon />
              </span>
              <span {...stylex.props(styles.brandName)}>lezer-grammars</span>
            </a>
            <p {...stylex.props(styles.footerTagline)}>
              Open-source Lezer syntax grammars for the web. MIT License.
            </p>
          </div>

          <nav aria-label="Footer links" {...stylex.props(styles.footerLinks)}>
            <a
              href="https://github.com/prosekit/lezer-grammars"
              target="_blank"
              rel="noreferrer"
              {...stylex.props(styles.footerNavLink)}
            >
              GitHub
            </a>
            <a
              href="https://lezer.codemirror.net/"
              target="_blank"
              rel="noreferrer"
              {...stylex.props(styles.footerNavLink)}
            >
              Lezer
            </a>
            <a
              href="https://codemirror.net/"
              target="_blank"
              rel="noreferrer"
              {...stylex.props(styles.footerNavLink)}
            >
              CodeMirror 6
            </a>
            <a
              href="https://prosekit.dev/"
              target="_blank"
              rel="noreferrer"
              {...stylex.props(styles.footerNavLink)}
            >
              ProseKit
            </a>
          </nav>
        </div>
      </footer>

      <LanguageCommandModal
        open={commandOpen}
        grammars={grammars}
        selectedId={selectedId}
        onSelect={(id) => handleSelectLanguage(id, true)}
        onClose={() => setCommandOpen(false)}
      />
    </div>
  )
}
