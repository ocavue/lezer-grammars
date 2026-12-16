import * as stylex from '@stylexjs/stylex'

import type { HighlightedLine } from '../editor/static-highlight.ts'
import { syntaxStyles } from '../editor/syntax-highlight.ts'
import { colors } from '../tokens/colors.stylex.ts'
import { spacing } from '../tokens/spacing.stylex.ts'
import { typography } from '../tokens/typography.stylex.ts'

interface HighlightedCodeProps {
  lines: readonly HighlightedLine[]
  variant?: 'preview' | 'block'
}

const styles = stylex.create({
  pre: {
    margin: spacing.s0,
    fontFamily: typography.fontMono,
    color: colors.textPrimary,
    overflowX: 'auto',
  },
  preview: {
    fontSize: typography.sizeCodePreview,
    lineHeight: typography.leadingCode,
    overflow: 'hidden',
  },
  block: {
    fontSize: typography.sizeCode,
    lineHeight: typography.leadingCode,
  },
  line: {
    display: 'block',
    whiteSpace: 'pre',
    minHeight: typography.leadingCode,
  },
  previewLine: {
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
})

export function HighlightedCode({ lines, variant = 'block' }: HighlightedCodeProps) {
  return (
    <pre {...stylex.props(styles.pre, variant === 'preview' ? styles.preview : styles.block)}>
      <code>
        {lines.map((line, lineIndex) => (
          <span
            key={lineIndex}
            {...stylex.props(styles.line, variant === 'preview' && styles.previewLine)}
          >
            {line.length === 0
              ? ' '
              : line.map((token, tokenIndex) => (
                  <span
                    key={tokenIndex}
                    {...(token.styleKey ? stylex.props(syntaxStyles[token.styleKey]) : undefined)}
                  >
                    {token.text}
                  </span>
                ))}
          </span>
        ))}
      </code>
    </pre>
  )
}
