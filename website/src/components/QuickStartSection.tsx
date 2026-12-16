import * as stylex from '@stylexjs/stylex'
import { useState } from 'react'
import type { GrammarMeta } from 'virtual:lezer-grammars'

import type { HighlightedLine } from '../editor/static-highlight.ts'
import { colors } from '../tokens/colors.stylex.ts'
import { motion } from '../tokens/motion.stylex.ts'
import { radii } from '../tokens/radii.stylex.ts'
import { shadows } from '../tokens/shadows.stylex.ts'
import { spacing } from '../tokens/spacing.stylex.ts'
import { typography } from '../tokens/typography.stylex.ts'

import { HighlightedCode } from './HighlightedCode.tsx'
import { CheckIcon, CopyIcon } from './Icons.tsx'

export type QuickStartTabId = 'umbrella' | 'single' | 'codemirror' | 'highlight'

export interface QuickStartSnippet {
  id: QuickStartTabId
  label: string
  installCmd: string
  code: string
  lines: readonly HighlightedLine[]
}

interface QuickStartSectionProps {
  activeGrammar: GrammarMeta
  snippets: readonly QuickStartSnippet[]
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
    paddingTop: spacing.s24,
    paddingBottom: spacing.s40,
    paddingLeft: spacing.s12,
    paddingRight: spacing.s12,
    [MOBILE]: {
      paddingTop: spacing.s20,
      paddingBottom: spacing.s24,
      paddingLeft: spacing.s8,
      paddingRight: spacing.s8,
    },
  },
  header: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing.s4,
    marginBottom: spacing.s12,
  },
  eyebrow: {
    fontFamily: typography.fontMono,
    fontSize: typography.size2xs,
    fontWeight: typography.weightSemibold,
    letterSpacing: typography.trackingWide,
    textTransform: 'uppercase',
    color: colors.textAccent,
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
  inlineCode: {
    fontFamily: typography.fontMono,
    fontSize: typography.sizeXs,
    color: colors.textPrimary,
    backgroundColor: colors.bgSurfaceSubtle,
    paddingTop: spacing.s1,
    paddingBottom: spacing.s1,
    paddingLeft: spacing.s3,
    paddingRight: spacing.s3,
    borderRadius: radii.xs,
  },
  card: {
    backgroundColor: colors.bgCard,
    borderWidth: spacing.borderWidth,
    borderStyle: 'solid',
    borderColor: colors.borderSubtle,
    borderRadius: radii.xl,
    overflow: 'hidden',
    boxShadow: shadows.md,
  },
  tabBar: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing.s4,
    paddingTop: spacing.s4,
    paddingBottom: spacing.s4,
    paddingLeft: spacing.s8,
    paddingRight: spacing.s8,
    backgroundColor: colors.bgSurfaceSubtle,
    borderBottomWidth: spacing.borderWidth,
    borderBottomStyle: 'solid',
    borderBottomColor: colors.borderSubtle,
    [MOBILE]: {
      paddingLeft: spacing.s6,
      paddingRight: spacing.s6,
    },
  },
  tabs: {
    display: 'flex',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.s2,
  },
  tabButton: {
    borderWidth: spacing.borderWidth,
    borderStyle: 'solid',
    borderColor: 'transparent',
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
    transitionProperty: 'background-color, color, border-color',
    transitionDuration: {
      default: motion.durationFast,
      [REDUCED_MOTION]: motion.durationInstant,
    },
    transitionTimingFunction: motion.easeOut,
    ':hover': {
      [HOVER_FINE]: {
        color: colors.textPrimary,
        backgroundColor: colors.bgHover,
      },
    },
    ':focus-visible': {
      outline: 'none',
      boxShadow: shadows.focusRing,
    },
  },
  tabButtonActive: {
    backgroundColor: colors.bgSurface,
    borderColor: colors.borderDefault,
    color: colors.textPrimary,
    fontWeight: typography.weightSemibold,
    boxShadow: shadows.xs,
  },
  copyButton: {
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
    ':focus-visible': {
      outline: 'none',
      boxShadow: shadows.focusRing,
    },
  },
  copyButtonCopied: {
    color: colors.textAccent,
    borderColor: colors.borderAccent,
    backgroundColor: colors.bgAccentSubtle,
  },
  installStrip: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.s4,
    paddingTop: spacing.s5,
    paddingBottom: spacing.s5,
    paddingLeft: spacing.s10,
    paddingRight: spacing.s10,
    backgroundColor: colors.bgCodeSnippet,
    borderBottomWidth: spacing.borderWidth,
    borderBottomStyle: 'solid',
    borderBottomColor: colors.borderSubtle,
    fontFamily: typography.fontMono,
    fontSize: typography.sizeXs,
    color: colors.textSecondary,
    overflowX: 'auto',
    [MOBILE]: {
      paddingLeft: spacing.s6,
      paddingRight: spacing.s6,
    },
  },
  promptChar: {
    color: colors.textAccent,
    marginRight: spacing.s3,
    userSelect: 'none',
  },
  codeArea: {
    paddingTop: spacing.s10,
    paddingBottom: spacing.s10,
    paddingLeft: spacing.s10,
    paddingRight: spacing.s10,
    backgroundColor: colors.bgEditor,
    overflowX: 'auto',
    [MOBILE]: {
      paddingTop: spacing.s8,
      paddingBottom: spacing.s8,
      paddingLeft: spacing.s6,
      paddingRight: spacing.s6,
    },
  },
})

export function QuickStartSection({ activeGrammar, snippets }: QuickStartSectionProps) {
  const [activeTab, setActiveTab] = useState<QuickStartTabId>('umbrella')
  const [copied, setCopied] = useState(false)

  const current = snippets.find((item) => item.id === activeTab) ?? snippets[0]
  if (!current) return null

  const dynamicInstall = current.installCmd.replaceAll('__LANG__', activeGrammar.id)
  const dynamicCode = current.code.replaceAll('__LANG__', activeGrammar.id)

  const dynamicLines: HighlightedLine[] = current.lines.map((line) => {
    return line.map((token) => ({
      ...token,
      text: token.text.replaceAll('__LANG__', activeGrammar.id),
    }))
  })

  async function handleCopy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(`${dynamicInstall}\n\n${dynamicCode}`)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch {
      // Clipboard may be unavailable.
    }
  }

  return (
    <section id="quickstart" aria-labelledby="quickstart-heading" {...stylex.props(styles.section)}>
      <div {...stylex.props(styles.header)}>
        <span {...stylex.props(styles.eyebrow)}>Quick Start</span>
        <h2 id="quickstart-heading" {...stylex.props(styles.heading)}>
          From install to highlighted syntax in three lines.
        </h2>
        <p {...stylex.props(styles.subtitle)}>
          Every language exports the same Lezer{' '}
          <code {...stylex.props(styles.inlineCode)}>parser</code> interface. Examples below track
          your currently selected grammar ({activeGrammar.name}).
        </p>
      </div>

      <div {...stylex.props(styles.card)}>
        <div {...stylex.props(styles.tabBar)}>
          <div role="tablist" aria-label="Integration method" {...stylex.props(styles.tabs)}>
            {snippets.map((snippet) => {
              const isSelected = snippet.id === current.id
              return (
                <button
                  key={snippet.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveTab(snippet.id)}
                  {...stylex.props(styles.tabButton, isSelected && styles.tabButtonActive)}
                >
                  {snippet.label}
                </button>
              )
            })}
          </div>

          <button
            type="button"
            onClick={() => {
              void handleCopy()
            }}
            {...stylex.props(styles.copyButton, copied && styles.copyButtonCopied)}
          >
            {copied ? <CheckIcon size="sm" /> : <CopyIcon size="sm" />}
            <span>{copied ? 'Copied' : 'Copy snippet'}</span>
          </button>
        </div>

        <div {...stylex.props(styles.installStrip)}>
          <code>
            <span {...stylex.props(styles.promptChar)}>$</span>
            {dynamicInstall}
          </code>
        </div>

        <div {...stylex.props(styles.codeArea)}>
          <HighlightedCode lines={dynamicLines} variant="block" />
        </div>
      </div>
    </section>
  )
}
