import * as stylex from '@stylexjs/stylex'
import { useState } from 'react'
import type { GrammarMeta } from 'virtual:lezer-grammars'

import { colors } from '../tokens/colors.stylex.ts'
import { motion } from '../tokens/motion.stylex.ts'
import { radii } from '../tokens/radii.stylex.ts'
import { shadows } from '../tokens/shadows.stylex.ts'
import { spacing } from '../tokens/spacing.stylex.ts'
import { typography } from '../tokens/typography.stylex.ts'

import { CheckIcon, CopyIcon, ExternalLinkIcon } from './Icons.tsx'

interface InstallBarProps {
  grammar: GrammarMeta
}

type SnippetMode = 'import' | 'install'

const HOVER_FINE = '@media (hover: hover) and (pointer: fine)'
const REDUCED_MOTION = '@media (prefers-reduced-motion: reduce)'
const MOBILE = '@media (max-width: 720px)'

const styles = stylex.create({
  root: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing.s4,
    paddingTop: spacing.s3,
    paddingBottom: spacing.s3,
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
  snippetGroup: {
    display: 'flex',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.s4,
    minWidth: 0,
    flex: '1 1 auto',
    [MOBILE]: {
      flexBasis: '100%',
    },
  },
  modeSwitch: {
    display: 'inline-flex',
    alignItems: 'center',
    padding: spacing.s1,
    borderRadius: radii.sm,
    backgroundColor: colors.bgSurface,
    borderWidth: spacing.borderWidth,
    borderStyle: 'solid',
    borderColor: colors.borderSubtle,
    flexShrink: 0,
  },
  modeButton: {
    borderWidth: spacing.s0,
    borderRadius: radii.xs,
    paddingTop: spacing.s1,
    paddingBottom: spacing.s1,
    paddingLeft: spacing.s4,
    paddingRight: spacing.s4,
    backgroundColor: 'transparent',
    color: colors.textTertiary,
    fontFamily: typography.fontSans,
    fontSize: typography.size2xs,
    fontWeight: typography.weightMedium,
    cursor: 'pointer',
    transitionProperty: 'background-color, color',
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
  modeButtonActive: {
    backgroundColor: colors.bgAccentSubtle,
    color: colors.textAccent,
    fontWeight: typography.weightSemibold,
  },
  codeText: {
    fontFamily: typography.fontMono,
    fontSize: typography.sizeXs,
    color: colors.textPrimary,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    userSelect: 'all',
    [MOBILE]: {
      flexBasis: '100%',
      whiteSpace: 'normal',
      overflowWrap: 'anywhere',
      textOverflow: 'clip',
    },
  },
  actions: {
    display: 'flex',
    alignItems: 'center',
    gap: spacing.s3,
    flexShrink: 0,
  },
  copyButton: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: spacing.s2,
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
    borderColor: colors.borderAccent,
    color: colors.textAccent,
    backgroundColor: colors.bgAccentSubtle,
  },
  sourceLink: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: spacing.s2,
    paddingTop: spacing.s2,
    paddingBottom: spacing.s2,
    paddingLeft: spacing.s4,
    paddingRight: spacing.s4,
    borderRadius: radii.sm,
    color: colors.textSecondary,
    fontFamily: typography.fontSans,
    fontSize: typography.sizeXs,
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
})

export function InstallBar({ grammar }: InstallBarProps) {
  const [mode, setMode] = useState<SnippetMode>('import')
  const [copied, setCopied] = useState(false)

  const snippet =
    mode === 'import'
      ? `import { parser } from '${grammar.importPath}'`
      : `npm install ${grammar.packageName}`

  async function handleCopy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(snippet)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch {
      // Clipboard may be unavailable in restricted contexts.
    }
  }

  return (
    <div {...stylex.props(styles.root)}>
      <div {...stylex.props(styles.snippetGroup)}>
        <div role="group" aria-label="Snippet format" {...stylex.props(styles.modeSwitch)}>
          <button
            type="button"
            onClick={() => setMode('import')}
            aria-pressed={mode === 'import'}
            {...stylex.props(styles.modeButton, mode === 'import' && styles.modeButtonActive)}
          >
            Import
          </button>
          <button
            type="button"
            onClick={() => setMode('install')}
            aria-pressed={mode === 'install'}
            {...stylex.props(styles.modeButton, mode === 'install' && styles.modeButtonActive)}
          >
            Install
          </button>
        </div>
        <code {...stylex.props(styles.codeText)}>{snippet}</code>
      </div>

      <div {...stylex.props(styles.actions)}>
        <button
          type="button"
          onClick={() => {
            void handleCopy()
          }}
          {...stylex.props(styles.copyButton, copied && styles.copyButtonCopied)}
        >
          {copied ? <CheckIcon size="sm" /> : <CopyIcon size="sm" />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>

        <a
          href={grammar.githubPath}
          target="_blank"
          rel="noreferrer"
          {...stylex.props(styles.sourceLink)}
        >
          <span>Source</span>
          <ExternalLinkIcon size="sm" />
        </a>
      </div>
    </div>
  )
}
