import * as stylex from '@stylexjs/stylex'
import { useCallback, useMemo, useState } from 'react'

import type { TreeNodeItem, TreeSummary } from '../editor/parse-tree.ts'
import { colors } from '../tokens/colors.stylex.ts'
import { motion } from '../tokens/motion.stylex.ts'
import { radii } from '../tokens/radii.stylex.ts'
import { shadows } from '../tokens/shadows.stylex.ts'
import { spacing } from '../tokens/spacing.stylex.ts'
import { typography } from '../tokens/typography.stylex.ts'

import type { HighlightRange } from './CodeEditor.tsx'
import { ChevronRightIcon } from './Icons.tsx'

interface TreeInspectorProps {
  summary: TreeSummary | null
  parseTimeMs: number | null
  cursorPos: number
  onHoverRange: (range: HighlightRange | null) => void
  onSelectRange: (range: HighlightRange) => void
}

const HOVER_FINE = '@media (hover: hover) and (pointer: fine)'
const REDUCED_MOTION = '@media (prefers-reduced-motion: reduce)'

const styles = stylex.create({
  root: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    minHeight: 0,
    backgroundColor: colors.bgSurface,
    borderLeftWidth: spacing.borderWidth,
    borderLeftStyle: 'solid',
    borderLeftColor: colors.borderSubtle,
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.s4,
    minHeight: spacing.toolbarHeight,
    paddingTop: spacing.s3,
    paddingBottom: spacing.s3,
    paddingLeft: spacing.s6,
    paddingRight: spacing.s6,
    borderBottomWidth: spacing.borderWidth,
    borderBottomStyle: 'solid',
    borderBottomColor: colors.borderSubtle,
  },
  headerTitleGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: spacing.s4,
    minWidth: 0,
  },
  title: {
    fontSize: typography.sizeXs,
    fontWeight: typography.weightSemibold,
    letterSpacing: typography.trackingWide,
    textTransform: 'uppercase',
    color: colors.textSecondary,
    whiteSpace: 'nowrap',
  },
  metricPill: {
    fontFamily: typography.fontMono,
    fontSize: typography.size2xs,
    color: colors.textSecondary,
    backgroundColor: colors.bgSurfaceSubtle,
    paddingTop: spacing.s1,
    paddingBottom: spacing.s1,
    paddingLeft: spacing.s3,
    paddingRight: spacing.s3,
    borderRadius: radii.full,
    whiteSpace: 'nowrap',
  },
  statusValid: {
    color: colors.textSuccess,
    backgroundColor: colors.bgSuccessSubtle,
  },
  statusError: {
    color: colors.textError,
    backgroundColor: colors.bgErrorSubtle,
  },
  collapseAction: {
    borderWidth: spacing.s0,
    backgroundColor: 'transparent',
    color: colors.textTertiary,
    fontFamily: typography.fontSans,
    fontSize: typography.sizeXs,
    fontWeight: typography.weightMedium,
    paddingTop: spacing.s2,
    paddingBottom: spacing.s2,
    paddingLeft: spacing.s3,
    paddingRight: spacing.s3,
    borderRadius: radii.xs,
    cursor: 'pointer',
    whiteSpace: 'nowrap',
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
  body: {
    flex: 1,
    minHeight: 0,
    overflow: 'auto',
    paddingTop: spacing.s4,
    paddingBottom: spacing.s8,
    paddingLeft: spacing.s3,
    paddingRight: spacing.s3,
    fontFamily: typography.fontMono,
    fontSize: typography.sizeXs,
    lineHeight: typography.leadingNormal,
  },
  rowWrap: {
    display: 'flex',
    flexDirection: 'column',
  },
  row: {
    boxSizing: 'border-box',
    display: 'flex',
    alignItems: 'center',
    gap: spacing.s2,
    width: '100%',
    paddingTop: spacing.s2,
    paddingBottom: spacing.s2,
    paddingRight: spacing.s4,
    borderWidth: spacing.s0,
    borderRadius: radii.xs,
    backgroundColor: 'transparent',
    color: colors.textPrimary,
    fontFamily: typography.fontMono,
    fontSize: typography.sizeXs,
    textAlign: 'left',
    cursor: 'pointer',
    whiteSpace: 'nowrap',
    transitionProperty: 'background-color, color',
    transitionDuration: {
      default: motion.durationFast,
      [REDUCED_MOTION]: motion.durationInstant,
    },
    transitionTimingFunction: motion.easeOut,
    ':hover': {
      [HOVER_FINE]: {
        backgroundColor: colors.bgHover,
      },
    },
    ':focus-visible': {
      outline: 'none',
      boxShadow: shadows.focusRing,
    },
  },
  rowActive: {
    backgroundColor: colors.bgAccentSubtle,
    ':hover': {
      [HOVER_FINE]: {
        backgroundColor: colors.bgAccentHover,
      },
    },
  },
  rowError: {
    backgroundColor: colors.bgErrorSubtle,
    color: colors.textError,
  },
  rowIndent: (depth: number) => ({
    paddingLeft: `calc(${spacing.s3} + ${depth} * ${spacing.treeIndentStep})`,
  }),
  toggleSlot: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: spacing.iconSm,
    height: spacing.iconSm,
    color: colors.textTertiary,
    flexShrink: 0,
    transitionProperty: 'transform',
    transitionDuration: {
      default: motion.durationFast,
      [REDUCED_MOTION]: motion.durationInstant,
    },
    transitionTimingFunction: motion.easeOut,
  },
  toggleExpanded: {
    transform: 'rotate(90deg)',
  },
  toggleLeafSpacer: {
    width: spacing.iconSm,
    height: spacing.iconSm,
    flexShrink: 0,
  },
  nodeName: {
    fontWeight: typography.weightMedium,
    color: colors.textPrimary,
  },
  nodeNameActive: {
    color: colors.textAccent,
    fontWeight: typography.weightSemibold,
  },
  nodeNameError: {
    color: colors.textError,
    fontWeight: typography.weightSemibold,
  },
  rangeText: {
    color: colors.textTertiary,
    fontSize: typography.size2xs,
  },
  tagBadge: {
    fontSize: typography.size2xs,
    color: colors.textAccent,
    backgroundColor: colors.bgAccentSubtle,
    paddingTop: spacing.s0,
    paddingBottom: spacing.s0,
    paddingLeft: spacing.s2,
    paddingRight: spacing.s2,
    borderRadius: radii.xs,
  },
  previewText: {
    color: colors.syntaxString,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  truncatedBanner: {
    marginTop: spacing.s4,
    marginLeft: spacing.s3,
    marginRight: spacing.s3,
    paddingTop: spacing.s3,
    paddingBottom: spacing.s3,
    paddingLeft: spacing.s4,
    paddingRight: spacing.s4,
    borderRadius: radii.sm,
    backgroundColor: colors.bgSurfaceSubtle,
    color: colors.textSecondary,
    fontFamily: typography.fontSans,
    fontSize: typography.sizeXs,
  },
  empty: {
    paddingTop: spacing.s12,
    paddingBottom: spacing.s12,
    textAlign: 'center',
    fontFamily: typography.fontSans,
    fontSize: typography.sizeSm,
    color: colors.textTertiary,
  },
})

function collectCollapsibleIds(node: TreeNodeItem, acc: Set<string>): void {
  if (node.children.length > 0 && node.depth > 0) {
    acc.add(node.id)
  }
  for (const child of node.children) {
    collectCollapsibleIds(child, acc)
  }
}

function isPosInside(node: TreeNodeItem, pos: number): boolean {
  if (node.from === node.to) return pos === node.from
  return pos >= node.from && pos <= node.to
}

interface TreeBranchProps {
  node: TreeNodeItem
  cursorPos: number
  collapsed: ReadonlySet<string>
  onToggleCollapse: (id: string) => void
  onHoverRange: (range: HighlightRange | null) => void
  onSelectRange: (range: HighlightRange) => void
}

function TreeBranch({
  node,
  cursorPos,
  collapsed,
  onToggleCollapse,
  onHoverRange,
  onSelectRange,
}: TreeBranchProps) {
  const hasChildren = node.children.length > 0
  const isCollapsed = collapsed.has(node.id)
  const containsCursor = isPosInside(node, cursorPos)
  const isDeepestMatch =
    containsCursor && !node.children.some((child) => isPosInside(child, cursorPos))

  return (
    <div {...stylex.props(styles.rowWrap)}>
      <button
        type="button"
        onMouseEnter={() => onHoverRange({ from: node.from, to: node.to })}
        onFocus={() => onHoverRange({ from: node.from, to: node.to })}
        onClick={() => {
          onSelectRange({ from: node.from, to: node.to })
        }}
        {...stylex.props(
          styles.row,
          styles.rowIndent(node.depth),
          isDeepestMatch && styles.rowActive,
          node.isError && styles.rowError,
        )}
      >
        {hasChildren ? (
          <span
            role="presentation"
            onClick={(event) => {
              event.stopPropagation()
              onToggleCollapse(node.id)
            }}
            {...stylex.props(styles.toggleSlot, !isCollapsed && styles.toggleExpanded)}
          >
            <ChevronRightIcon size="sm" />
          </span>
        ) : (
          <span {...stylex.props(styles.toggleLeafSpacer)} />
        )}
        <span
          {...stylex.props(
            styles.nodeName,
            isDeepestMatch && styles.nodeNameActive,
            node.isError && styles.nodeNameError,
          )}
        >
          {node.name}
        </span>
        <span {...stylex.props(styles.rangeText)}>
          [{node.from}..{node.to}]
        </span>
        {node.tagName && <span {...stylex.props(styles.tagBadge)}>{node.tagName}</span>}
        {node.preview && <span {...stylex.props(styles.previewText)}>"{node.preview}"</span>}
      </button>

      {hasChildren &&
        !isCollapsed &&
        node.children.map((child) => (
          <TreeBranch
            key={child.id}
            node={child}
            cursorPos={cursorPos}
            collapsed={collapsed}
            onToggleCollapse={onToggleCollapse}
            onHoverRange={onHoverRange}
            onSelectRange={onSelectRange}
          />
        ))}
    </div>
  )
}

export function TreeInspector({
  summary,
  parseTimeMs,
  cursorPos,
  onHoverRange,
  onSelectRange,
}: TreeInspectorProps) {
  const [collapsed, setCollapsed] = useState<ReadonlySet<string>>(() => new Set())

  const allCollapsibleIds = useMemo(() => {
    const ids = new Set<string>()
    if (summary?.root) {
      collectCollapsibleIds(summary.root, ids)
    }
    return ids
  }, [summary])

  const allCollapsed = allCollapsibleIds.size > 0 && collapsed.size >= allCollapsibleIds.size

  const handleToggleCollapse = useCallback((id: string) => {
    setCollapsed((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }, [])

  function handleToggleAll(): void {
    if (allCollapsed) {
      setCollapsed(new Set())
    } else {
      setCollapsed(new Set(allCollapsibleIds))
    }
  }

  const formattedTime =
    parseTimeMs == null
      ? null
      : parseTimeMs < 0.1
        ? '<0.1 ms'
        : `${parseTimeMs.toFixed(parseTimeMs < 10 ? 2 : 1)} ms`

  return (
    <section aria-label="Live Lezer syntax tree" {...stylex.props(styles.root)}>
      <div {...stylex.props(styles.header)}>
        <div {...stylex.props(styles.headerTitleGroup)}>
          <span {...stylex.props(styles.title)}>Syntax Tree</span>
          {summary && (
            <span
              {...stylex.props(
                styles.metricPill,
                summary.errorCount === 0 ? styles.statusValid : styles.statusError,
              )}
            >
              {summary.errorCount === 0
                ? 'Valid'
                : `${summary.errorCount} ${summary.errorCount === 1 ? 'error' : 'errors'}`}
            </span>
          )}
          {formattedTime && <span {...stylex.props(styles.metricPill)}>{formattedTime}</span>}
        </div>

        {allCollapsibleIds.size > 0 && (
          <button type="button" onClick={handleToggleAll} {...stylex.props(styles.collapseAction)}>
            {allCollapsed ? 'Expand' : 'Collapse'}
          </button>
        )}
      </div>

      <div onMouseLeave={() => onHoverRange(null)} {...stylex.props(styles.body)}>
        {summary?.root ? (
          <>
            <TreeBranch
              node={summary.root}
              cursorPos={cursorPos}
              collapsed={collapsed}
              onToggleCollapse={handleToggleCollapse}
              onHoverRange={onHoverRange}
              onSelectRange={onSelectRange}
            />
            {summary.truncated && (
              <div {...stylex.props(styles.truncatedBanner)}>
                Showing the first 1,200 of {summary.totalNodes.toLocaleString()} nodes.
              </div>
            )}
          </>
        ) : (
          <div {...stylex.props(styles.empty)}>Loading grammar parser…</div>
        )}
      </div>
    </section>
  )
}
