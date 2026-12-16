import { TreeFragment, type SyntaxNode } from '@lezer/common'

import { diff } from './editor.ts'
import { renderHighlight } from './highlight.ts'
import type { Language } from './languages.ts'

interface Segment {
  from: number
  to: number
  reused: boolean
}

export interface ReuseDemo {
  length: number
  segments: Segment[]
  reusedPercent: number
}

export function measureReuse(language: Language): ReuseDemo {
  const before = language.samples[0].text
  const middle = before.indexOf('\n', Math.floor(before.length / 2)) + 1
  const after = `${before.slice(0, middle)} ${before.slice(middle)}`

  const fragments = TreeFragment.applyChanges(TreeFragment.addTree(language.parser.parse(before)), [
    diff(before, after),
  ])
  const segments: Segment[] = []
  let pos = 0
  for (const fragment of fragments) {
    if (fragment.from > pos) {
      segments.push({ from: pos, to: fragment.from, reused: false })
    }
    segments.push({ from: fragment.from, to: fragment.to, reused: true })
    pos = fragment.to
  }
  if (pos < after.length) {
    segments.push({ from: pos, to: after.length, reused: false })
  }
  const reused = fragments.reduce((sum, fragment) => sum + fragment.to - fragment.from, 0)
  return {
    length: after.length,
    segments,
    reusedPercent: Math.floor((reused / after.length) * 100),
  }
}

export interface RecoveryRow {
  html: string
  node: string
  isError: boolean
}

function containsError(node: SyntaxNode): boolean {
  if (node.type.isError) {
    return true
  }
  for (let child = node.firstChild; child; child = child.nextSibling) {
    if (containsError(child)) {
      return true
    }
  }
  return false
}

export function renderRecovery(language: Language, text: string): RecoveryRow[] {
  const tree = language.parser.parse(text)
  const rows: RecoveryRow[] = []
  for (let node = tree.topNode.firstChild; node; node = node.nextSibling) {
    const to = text.endsWith('\n', node.to) ? node.to - 1 : node.to
    rows.push({
      html: renderHighlight(text, tree, [], node.from, to),
      node: node.name,
      isError: containsError(node),
    })
  }
  return rows
}
