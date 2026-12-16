import * as stylex from '@stylexjs/stylex'
import { useCallback, useState } from 'react'

import { MAX_INSPECTED_NODES, type TreeNodeItem, type TreeSummary } from '../editor/parse-tree.ts'
import { colors } from '../tokens/colors.stylex.ts'
import { layers } from '../tokens/layers.stylex.ts'
import { media } from '../tokens/media.stylex.ts'
import { motion } from '../tokens/motion.stylex.ts'
import { radii } from '../tokens/radii.stylex.ts'
import { shadows } from '../tokens/shadows.stylex.ts'
import { spacing } from '../tokens/spacing.stylex.ts'
import { typography } from '../tokens/typography.stylex.ts'

import type { HighlightRange } from './CodeEditor.tsx'
import { ChevronRightIcon } from './Icons.tsx'

interface TreeInspectorProps {
  summary: TreeSummary | null
  cursorPos: number
  onHoverRange: (range: HighlightRange | null) => void
  onSelectRange: (range: HighlightRange) => void
}

const DEFAULT_EXPANDED_DEPTH = 3

const styles = stylex.create({
  root: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    minHeight: 0,
    backgroundColor: colors.bgSurface,
    overflowX: 'hidden',
    overflowY: 'hidden',
  },
  header: {
    position: 'sticky',
    top: spacing.s0,
    zIndex: layers.overlay,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.s4,
    paddingBlock: spacing.s5,
    paddingInline: spacing.s7,
    borderBottomWidth: spacing.borderWidth,
    borderBottomStyle: 'solid',
    borderBottomColor: colors.borderSubtle,
    backgroundColor: colors.bgSurfaceSubtle,
    flexShrink: 0,
  },
  headerTitle: {
    fontSize: typography.sizeXs,
    fontWeight: typography.weightSemibold,
    textTransform: 'uppercase',
    letterSpacing: typography.trackingWide,
    color: colors.textSecondary,
  },
  headerStats: {
    display: 'flex',
    alignItems: 'center',
    gap: spacing.s4,
    fontSize: typography.sizeXs,
    fontVariantNumeric: 'tabular-nums',
    color: colors.textTertiary,
  },
  errorPill: {
    display: 'inline-flex',
    alignItems: 'center',
    paddingBlock: spacing.s1,
    paddingInline: spacing.s4,
    borderRadius: radii.full,
    backgroundColor: colors.bgErrorSubtle,
    color: colors.textError,
    fontSize: typography.size2xs,
    fontWeight: typography.weightSemibold,
  },
  scrollArea: {
    flexGrow: 1,
    minHeight: 0,
    overflowY: 'auto',
    overflowX: 'hidden',
    paddingBlock: spacing.s4,
    paddingInline: spacing.s3,
  },
  rowShell: {
    display: 'flex',
    alignItems: 'center',
    width: '100%',
    borderRadius: radii.sm,
    backgroundColor: {
      default: 'transparent',
      ':hover': {
        default: null,
        [media.hoverFine]: colors.bgHover,
      },
    },
    transitionProperty: 'background-color',
    transitionDuration: {
      default: motion.durationFast,
      [media.reducedMotion]: motion.durationInstant,
    },
    transitionTimingFunction: motion.easeOut,
  },
  rowShellActive: {
    backgroundColor: {
      default: colors.bgAccentSubtle,
      ':hover': {
        default: null,
        [media.hoverFine]: colors.bgAccentHover,
      },
    },
  },
  rowShellError: {
    backgroundColor: {
      default: colors.bgErrorSubtle,
      ':hover': {
        default: null,
        [media.hoverFine]: colors.bgErrorHover,
      },
    },
  },
  rowIndent: (depth: number) => ({
    paddingLeft: `calc(${spacing.s3} + ${depth} * ${spacing.treeIndentStep})`,
  }),
  toggleButton: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: spacing.s10,
    height: spacing.s12,
    padding: spacing.s0,
    borderWidth: spacing.s0,
    borderStyle: 'none',
    borderRadius: radii.xs,
    backgroundColor: 'transparent',
    color: colors.textTertiary,
    cursor: 'pointer',
    flexShrink: 0,
    outline: 'none',
    boxShadow: {
      default: null,
      ':focus-visible': shadows.focusRing,
    },
  },
  toggleSpacer: {
    display: 'inline-block',
    width: spacing.s10,
    flexShrink: 0,
  },
  chevronIcon: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    transitionProperty: 'transform',
    transitionDuration: {
      default: motion.durationFast,
      [media.reducedMotion]: motion.durationInstant,
    },
    transitionTimingFunction: motion.easeOut,
  },
  chevronExpanded: {
    transform: motion.rotateQuarter,
  },
  selectButton: {
    display: 'flex',
    alignItems: 'center',
    gap: spacing.s3,
    flexGrow: 1,
    minWidth: spacing.s0,
    paddingBlock: spacing.s2,
    paddingLeft: spacing.s2,
    paddingRight: spacing.s4,
    borderWidth: spacing.s0,
    borderStyle: 'none',
    borderRadius: radii.sm,
    backgroundColor: 'transparent',
    color: colors.textPrimary,
    fontFamily: typography.fontMono,
    fontSize: typography.sizeXs,
    lineHeight: typography.leadingNormal,
    textAlign: 'left',
    cursor: 'pointer',
    outline: 'none',
    boxShadow: {
      default: null,
      ':focus-visible': shadows.focusRing,
    },
  },
  nodeName: {
    fontWeight: typography.weightMedium,
    color: colors.textPrimary,
    flexShrink: 0,
    whiteSpace: 'nowrap',
  },
  nodeNameError: {
    color: colors.textError,
    fontWeight: typography.weightSemibold,
  },
  tagBadge: {
    paddingBlock: spacing.s0,
    paddingInline: spacing.s3,
    borderRadius: radii.xs,
    backgroundColor: colors.bgSurfaceSubtle,
    borderWidth: spacing.borderWidth,
    borderStyle: 'solid',
    borderColor: colors.borderSubtle,
    color: colors.textAccent,
    fontSize: typography.size2xs,
    lineHeight: typography.leadingNormal,
    flexShrink: 0,
    whiteSpace: 'nowrap',
  },
  previewText: {
    color: colors.textSecondary,
    flexGrow: 1,
    minWidth: spacing.s0,
    overflowX: 'hidden',
    overflowY: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  rangeText: {
    marginLeft: 'auto',
    paddingLeft: spacing.s3,
    color: colors.textTertiary,
    fontSize: typography.size2xs,
    fontVariantNumeric: 'tabular-nums',
    flexShrink: 0,
    whiteSpace: 'nowrap',
  },
  truncatedBanner: {
    marginTop: spacing.s4,
    marginInline: spacing.s3,
    paddingBlock: spacing.s4,
    paddingInline: spacing.s6,
    borderRadius: radii.md,
    backgroundColor: colors.bgSurfaceSubtle,
    borderWidth: spacing.borderWidth,
    borderStyle: 'solid',
    borderColor: colors.borderSubtle,
    color: colors.textSecondary,
    fontSize: typography.sizeXs,
  },
  empty: {
    padding: spacing.s12,
    textAlign: 'center',
    color: colors.textTertiary,
    fontSize: typography.sizeSm,
  },
})

interface TreeRowProps {
  node: TreeNodeItem
  cursorPos: number
  toggled: ReadonlySet<string>
  onToggle: (id: string) => void
  onHoverRange: (range: HighlightRange | null) => void
  onSelectRange: (range: HighlightRange) => void
}

function isNodeExpanded(node: TreeNodeItem, toggled: ReadonlySet<string>): boolean {
  const defaultOpen = node.depth < DEFAULT_EXPANDED_DEPTH
  return toggled.has(node.id) ? !defaultOpen : defaultOpen
}

function TreeRow({
  node,
  cursorPos,
  toggled,
  onToggle,
  onHoverRange,
  onSelectRange,
}: TreeRowProps) {
  const hasChildren = node.children.length > 0
  const expanded = hasChildren && isNodeExpanded(node, toggled)
  const containsCursor =
    node.from <= cursorPos &&
    cursorPos <= node.to &&
    (node.to > node.from || node.from === cursorPos)
  const isTightActive = containsCursor && (!hasChildren || !expanded)

  return (
    <div
      role="treeitem"
      aria-expanded={hasChildren ? expanded : undefined}
      aria-selected={isTightActive}
    >
      <div
        {...stylex.props(
          styles.rowShell,
          styles.rowIndent(node.depth),
          isTightActive && styles.rowShellActive,
          node.isError && styles.rowShellError,
        )}
        onMouseEnter={() => {
          onHoverRange({ from: node.from, to: node.to })
        }}
        onMouseLeave={() => {
          onHoverRange(null)
        }}
      >
        {hasChildren ? (
          <button
            type="button"
            {...stylex.props(styles.toggleButton)}
            aria-label={expanded ? `Collapse ${node.name}` : `Expand ${node.name}`}
            onClick={() => {
              onToggle(node.id)
            }}
          >
            <span {...stylex.props(styles.chevronIcon, expanded && styles.chevronExpanded)}>
              <ChevronRightIcon size="sm" />
            </span>
          </button>
        ) : (
          <span {...stylex.props(styles.toggleSpacer)} aria-hidden="true" />
        )}

        <button
          type="button"
          {...stylex.props(styles.selectButton)}
          onClick={() => {
            onSelectRange({ from: node.from, to: node.to })
          }}
        >
          <span {...stylex.props(styles.nodeName, node.isError && styles.nodeNameError)}>
            {node.name}
          </span>
          {node.tagName && <span {...stylex.props(styles.tagBadge)}>{node.tagName}</span>}
          {node.preview && (
            <span {...stylex.props(styles.previewText)} title={node.preview}>
              &ldquo;{node.preview}&rdquo;
            </span>
          )}
          <span {...stylex.props(styles.rangeText)}>
            {node.from}:{node.to}
          </span>
        </button>
      </div>

      {expanded && (
        <div role="group">
          {node.children.map((child) => (
            <TreeRow
              key={child.id}
              node={child}
              cursorPos={cursorPos}
              toggled={toggled}
              onToggle={onToggle}
              onHoverRange={onHoverRange}
              onSelectRange={onSelectRange}
            />
          ))}
        </div>
      )}
    </div>
  )
}

export function TreeInspector({
  summary,
  cursorPos,
  onHoverRange,
  onSelectRange,
}: TreeInspectorProps) {
  const [toggled, setToggled] = useState<Set<string>>(() => new Set())

  const handleToggle = useCallback((id: string) => {
    setToggled((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }, [])

  const nodeCountLabel = summary
    ? summary.truncated
      ? `${MAX_INSPECTED_NODES.toLocaleString()}+ nodes`
      : `${summary.totalNodes.toLocaleString()} nodes`
    : null

  return (
    <aside {...stylex.props(styles.root)} aria-label="Syntax tree inspector">
      <div {...stylex.props(styles.header)}>
        <span {...stylex.props(styles.headerTitle)}>Syntax Tree</span>
        {summary && (
          <div {...stylex.props(styles.headerStats)}>
            <span>{nodeCountLabel}</span>
            {summary.errorCount > 0 && (
              <span {...stylex.props(styles.errorPill)}>
                {summary.errorCount} {summary.errorCount === 1 ? 'error' : 'errors'}
              </span>
            )}
          </div>
        )}
      </div>

      <div
        {...stylex.props(styles.scrollArea)}
        role="tree"
        aria-label="Parsed Lezer syntax tree"
        onMouseLeave={() => {
          onHoverRange(null)
        }}
      >
        {summary?.root ? (
          <>
            <TreeRow
              node={summary.root}
              cursorPos={cursorPos}
              toggled={toggled}
              onToggle={handleToggle}
              onHoverRange={onHoverRange}
              onSelectRange={onSelectRange}
            />
            {summary.truncated && (
              <div {...stylex.props(styles.truncatedBanner)}>
                Showing the first {MAX_INSPECTED_NODES.toLocaleString()} nodes for instant
                responsiveness.
              </div>
            )}
          </>
        ) : (
          <div {...stylex.props(styles.empty)}>Loading syntax tree…</div>
        )}
      </div>
    </aside>
  )
}
