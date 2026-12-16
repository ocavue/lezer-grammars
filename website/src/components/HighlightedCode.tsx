import * as stylex from '@stylexjs/stylex'

import type { HighlightedLine } from '../editor/static-highlight.ts'
import { syntaxStyles } from '../editor/syntax-highlight.ts'
import { colors } from '../tokens/colors.stylex.ts'
import { spacing } from '../tokens/spacing.stylex.ts'
import { typography } from '../tokens/typography.stylex.ts'

interface HighlightedCodeProps {
  lines: readonly HighlightedLine[]
  variant?: 'preview' | 'block'
  replacePlaceholder?: { from: string; to: string }
}

const styles = stylex.create({
  pre: {
    margin: spacing.s0,
    fontFamily: typography.fontMono,
    lineHeight: typography.leadingCode,
    color: colors.textPrimary,
    tabSize: 2,
    whiteSpace: 'pre',
  },
  preview: {
    fontSize: typography.sizeCodePreview,
    overflowX: 'hidden',
    overflowY: 'hidden',
    userSelect: 'none',
  },
  block: {
    fontSize: typography.sizeCode,
    overflowX: 'auto',
    overflowY: 'hidden',
  },
  line: {
    display: 'block',
    minHeight: typography.codeLineHeight,
  },
})

export function HighlightedCode({
  lines,
  variant = 'block',
  replacePlaceholder,
}: HighlightedCodeProps) {
  return (
    <pre {...stylex.props(styles.pre, variant === 'preview' ? styles.preview : styles.block)}>
      <code>
        {lines.map((line, lineIndex) => (
          <span key={lineIndex} {...stylex.props(styles.line)}>
            {line.map((token, tokenIndex) => {
              const text = replacePlaceholder
                ? token.text.replaceAll(replacePlaceholder.from, replacePlaceholder.to)
                : token.text
              if (token.styleKeys.length === 0) {
                return <span key={tokenIndex}>{text}</span>
              }
              return (
                <span
                  key={tokenIndex}
                  {...stylex.props(...token.styleKeys.map((key) => syntaxStyles[key]))}
                >
                  {text}
                </span>
              )
            })}
          </span>
        ))}
      </code>
    </pre>
  )
}
