import * as stylex from '@stylexjs/stylex'
import { useCallback, useMemo, useRef, useState } from 'react'

import { MAX_INSPECTED_NODES, type TreeNodeItem, type TreeSummary } from '../editor/parse-tree.ts'
import { sharedStyles } from '../styles/shared.ts'
import { colors } from '../tokens/colors.stylex.ts'
import { layers } from '../tokens/layers.stylex.ts'
import { media } from '../tokens/media.stylex.ts'
import { motion } from '../tokens/motion.stylex.ts'
import { radii } from '../tokens/radii.stylex.ts'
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

interface FlatTreeEntry {
  node: TreeNodeItem
  parentId: string | null
  hasChildren: boolean
  expanded: boolean
}

const DEFAULT_EXPANDED_DEPTH = 3

function isNodeExpanded(node: TreeNodeItem, toggled: ReadonlySet<string>): boolean {
  const defaultOpen = node.depth < DEFAULT_EXPANDED_DEPTH
  return toggled.has(node.id) ? !defaultOpen : defaultOpen
}

function flattenVisibleNodes(
  root: TreeNodeItem | null,
  toggled: ReadonlySet<string>,
): FlatTreeEntry[] {
  if (!root) return []
  const result: FlatTreeEntry[] = []

  function walk(node: TreeNodeItem, parentId: string | null): void {
    const hasChildren = node.children.length > 0
    const expanded = hasChildren && isNodeExpanded(node, toggled)
    result.push({ node, parentId, hasChildren, expanded })
    if (expanded) {
      for (const child of node.children) {
        walk(child, node.id)
      }
    }
  }

  walk(root, null)
  return result
}

function findActiveNodeId(entries: readonly FlatTreeEntry[], cursorPos: number): string | null {
  let best: TreeNodeItem | null = null
  for (const { node } of entries) {
    const contains =
      node.from <= cursorPos &&
      cursorPos <= node.to &&
      (node.to > node.from || node.from === cursorPos)
    if (!contains) continue

    if (!best || node.depth > best.depth || (node.depth === best.depth && node.from >= best.from)) {
      best = node
    }
  }
  return best?.id ?? null
}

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
  rowItem: {
    display: 'flex',
    alignItems: 'center',
    gap: spacing.s3,
    width: '100%',
    paddingBlock: spacing.s2,
    paddingRight: spacing.s4,
    borderRadius: radii.sm,
    backgroundColor: {
      default: 'transparent',
      ':hover': {
        default: null,
        [media.hoverFine]: colors.bgHover,
      },
    },
    color: colors.textPrimary,
    fontFamily: typography.fontMono,
    fontSize: typography.sizeXs,
    lineHeight: typography.leadingNormal,
    cursor: 'pointer',
    userSelect: 'none',
    transitionProperty: 'background-color',
    transitionDuration: {
      default: motion.durationFast,
      [media.reducedMotion]: motion.durationInstant,
    },
    transitionTimingFunction: motion.easeOut,
  },
  rowItemActive: {
    backgroundColor: {
      default: colors.bgAccentSubtle,
      ':hover': {
        default: null,
        [media.hoverFine]: colors.bgAccentHover,
      },
    },
  },
  rowItemError: {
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
  chevronHit: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: spacing.s10,
    height: spacing.s10,
    color: colors.textTertiary,
    flexShrink: 0,
    borderRadius: radii.xs,
  },
  chevronSpacer: {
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

export function TreeInspector({
  summary,
  cursorPos,
  onHoverRange,
  onSelectRange,
}: TreeInspectorProps) {
  const [toggled, setToggled] = useState<Set<string>>(() => new Set())
  const [focusedId, setFocusedId] = useState<string | null>(null)
  const rowRefs = useRef<Map<string, HTMLDivElement>>(new Map())

  const visibleEntries = useMemo(() => {
    return flattenVisibleNodes(summary?.root ?? null, toggled)
  }, [summary, toggled])

  const activeNodeId = useMemo(() => {
    return findActiveNodeId(visibleEntries, cursorPos)
  }, [visibleEntries, cursorPos])

  const tabbableId = useMemo(() => {
    if (focusedId && visibleEntries.some((entry) => entry.node.id === focusedId)) {
      return focusedId
    }
    return activeNodeId ?? visibleEntries[0]?.node.id ?? null
  }, [focusedId, activeNodeId, visibleEntries])

  const focusNode = useCallback((id: string) => {
    setFocusedId(id)
    rowRefs.current.get(id)?.focus()
  }, [])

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

  const handleTreeKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLDivElement>, index: number) => {
      const current = visibleEntries[index]
      if (!current) return

      if (event.key === 'ArrowDown') {
        event.preventDefault()
        const next = visibleEntries[index + 1]
        if (next) focusNode(next.node.id)
      } else if (event.key === 'ArrowUp') {
        event.preventDefault()
        const prev = visibleEntries[index - 1]
        if (prev) focusNode(prev.node.id)
      } else if (event.key === 'ArrowRight') {
        event.preventDefault()
        if (current.hasChildren && !current.expanded) {
          handleToggle(current.node.id)
        } else if (current.hasChildren && current.expanded && current.node.children[0]) {
          focusNode(current.node.children[0].id)
        }
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault()
        if (current.hasChildren && current.expanded) {
          handleToggle(current.node.id)
        } else if (current.parentId) {
          focusNode(current.parentId)
        }
      } else if (event.key === 'Home') {
        event.preventDefault()
        const first = visibleEntries[0]
        if (first) focusNode(first.node.id)
      } else if (event.key === 'End') {
        event.preventDefault()
        const last = visibleEntries[visibleEntries.length - 1]
        if (last) focusNode(last.node.id)
      } else if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault()
        onSelectRange({ from: current.node.from, to: current.node.to })
      }
    },
    [visibleEntries, focusNode, handleToggle, onSelectRange],
  )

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
        {visibleEntries.length > 0 ? (
          <>
            {visibleEntries.map((entry, index) => {
              const { node, hasChildren, expanded } = entry
              const isActive = node.id === activeNodeId
              const isTabbable = node.id === tabbableId

              return (
                <div
                  key={node.id}
                  ref={(el) => {
                    if (el) {
                      rowRefs.current.set(node.id, el)
                    } else {
                      rowRefs.current.delete(node.id)
                    }
                  }}
                  role="treeitem"
                  aria-level={node.depth + 1}
                  aria-expanded={hasChildren ? expanded : undefined}
                  aria-selected={isActive}
                  tabIndex={isTabbable ? 0 : -1}
                  {...stylex.props(
                    styles.rowItem,
                    styles.rowIndent(node.depth),
                    sharedStyles.focusRing,
                    isActive && styles.rowItemActive,
                    node.isError && styles.rowItemError,
                  )}
                  onClick={() => {
                    setFocusedId(node.id)
                    onSelectRange({ from: node.from, to: node.to })
                  }}
                  onKeyDown={(event) => {
                    handleTreeKeyDown(event, index)
                  }}
                  onMouseEnter={() => {
                    onHoverRange({ from: node.from, to: node.to })
                  }}
                  onFocus={() => {
                    setFocusedId(node.id)
                    onHoverRange({ from: node.from, to: node.to })
                  }}
                  onBlur={() => {
                    onHoverRange(null)
                  }}
                >
                  {hasChildren ? (
                    <span
                      {...stylex.props(styles.chevronHit)}
                      aria-hidden="true"
                      onClick={(event) => {
                        event.stopPropagation()
                        handleToggle(node.id)
                      }}
                    >
                      <span
                        {...stylex.props(styles.chevronIcon, expanded && styles.chevronExpanded)}
                      >
                        <ChevronRightIcon size="sm" />
                      </span>
                    </span>
                  ) : (
                    <span {...stylex.props(styles.chevronSpacer)} aria-hidden="true" />
                  )}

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
                </div>
              )
            })}
            {summary?.truncated && (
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
