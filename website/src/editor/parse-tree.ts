import { NodeType, Tree } from '@lezer/common'
import { highlightTree } from '@lezer/highlight'

import { tagNameHighlighter } from './syntax-highlight.ts'

export interface TreeNodeItem {
  id: string
  name: string
  from: number
  to: number
  depth: number
  isError: boolean
  tagName: string | null
  preview: string | null
  children: TreeNodeItem[]
}

export interface TreeSummary {
  root: TreeNodeItem | null
  totalNodes: number
  errorCount: number
  truncated: boolean
}

export interface BreadcrumbSegment {
  id: string
  name: string
  from: number
  to: number
  isError: boolean
}

export const MAX_INSPECTED_NODES = 1200

function safeSliceEnd(doc: string, from: number, maxUnits: number): number {
  const rawEnd = Math.min(doc.length, from + maxUnits)
  if (rawEnd > from && rawEnd < doc.length) {
    const code = doc.charCodeAt(rawEnd - 1)
    if (code >= 0xd800 && code <= 0xdbff) {
      return rawEnd - 1
    }
  }
  return rawEnd
}

function formatPreview(text: string): string {
  const escaped = text.replaceAll('\n', '\\n').replaceAll('\t', '\\t').replaceAll('\r', '\\r')
  const chars = Array.from(escaped)
  if (chars.length <= 36) return escaped
  return `${chars.slice(0, 35).join('')}…`
}

function collectTagRanges(tree: Tree, maxTo: number): Map<string, string> {
  const map = new Map<string, string>()
  highlightTree(
    tree,
    tagNameHighlighter,
    (from, to, classes) => {
      const key = `${from}:${to}`
      if (!map.has(key) && classes) {
        map.set(key, classes.split(' ')[0] ?? classes)
      }
    },
    0,
    maxTo,
  )
  return map
}

function attachTagsToTree(node: TreeNodeItem, tagMap: Map<string, string>): void {
  const hasSameRangeChild = node.children.some(
    (child) => child.from === node.from && child.to === node.to,
  )
  if (!hasSameRangeChild) {
    node.tagName = tagMap.get(`${node.from}:${node.to}`) ?? null
  }
  for (const child of node.children) {
    attachTagsToTree(child, tagMap)
  }
}

export function buildTreeSummary(tree: Tree, doc: string): TreeSummary {
  if (tree === Tree.empty || tree.topNode.type === NodeType.none) {
    return {
      root: null,
      totalNodes: 0,
      errorCount: 0,
      truncated: false,
    }
  }

  let totalNodes = 0
  let errorCount = 0
  let truncated = false
  let maxInspectedTo = 0

  const cursor = tree.cursor()

  function readNode(depth: number): TreeNodeItem {
    totalNodes += 1
    const from = cursor.from
    const to = cursor.to
    if (to > maxInspectedTo) {
      maxInspectedTo = to
    }
    const isError = cursor.type.isError
    if (isError) {
      errorCount += 1
    }

    const name = isError ? '⚠ Error' : cursor.name || 'Anonymous'
    const id = `${depth}:${from}:${to}:${name}:${totalNodes}`
    const children: TreeNodeItem[] = []
    const hasTreeChildren = cursor.firstChild()

    if (hasTreeChildren) {
      do {
        if (totalNodes < MAX_INSPECTED_NODES) {
          children.push(readNode(depth + 1))
        } else {
          truncated = true
          break
        }
      } while (cursor.nextSibling())
      cursor.parent()
    }

    const isLeaf = !hasTreeChildren
    const sliceEnd = isLeaf && to > from ? Math.min(to, safeSliceEnd(doc, from, 80)) : from
    const rawSlice = sliceEnd > from ? doc.slice(from, sliceEnd) : ''
    const preview = rawSlice ? formatPreview(rawSlice) : null

    return {
      id,
      name,
      from,
      to,
      depth,
      isError,
      tagName: null,
      preview,
      children,
    }
  }

  const root = readNode(0)
  const tagMap = collectTagRanges(tree, maxInspectedTo)
  attachTagsToTree(root, tagMap)

  return {
    root,
    totalNodes,
    errorCount,
    truncated,
  }
}

export function getCursorBreadcrumbs(tree: Tree, pos: number): BreadcrumbSegment[] {
  if (tree === Tree.empty || tree.topNode.type === NodeType.none) {
    return []
  }

  const clampedPos = Math.max(0, Math.min(pos, tree.length))
  const segments: BreadcrumbSegment[] = []
  let node = tree.resolveInner(clampedPos, -1)
  if (node.parent && node.from === node.to) {
    node = tree.resolveInner(clampedPos, 1)
  }

  let current: typeof node | null = node
  let index = 0
  while (current) {
    segments.push({
      id: `${index}:${current.from}:${current.to}:${current.name}`,
      name: current.type.isError ? '⚠ Error' : current.name || 'Node',
      from: current.from,
      to: current.to,
      isError: current.type.isError,
    })
    current = current.parent
    index += 1
  }

  segments.reverse()
  return segments
}
