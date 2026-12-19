import { brotliCompressSync, constants } from 'node:zlib'

import type { TreeBuffer } from '@lezer/common'
import { Tree, TreeFragment, type Parser, type SyntaxNode } from '@lezer/common'
import { rolldown } from 'rolldown'

import { diff } from './editor.ts'
import { renderHighlight } from './highlight.ts'
import type { Language } from './languages.ts'
import { siteRules } from './site-theme.ts'

export interface ReuseDemo {
  length: number
  reused: number
  percent: number
}

function collectSubtrees(tree: Tree | TreeBuffer, subtrees: Set<Tree | TreeBuffer>): void {
  subtrees.add(tree)
  if (tree instanceof Tree) {
    for (const child of tree.children) {
      collectSubtrees(child, subtrees)
    }
  }
}

function countReused(tree: Tree | TreeBuffer, previous: Set<Tree | TreeBuffer>): number {
  if (previous.has(tree)) {
    return tree.length
  }
  if (!(tree instanceof Tree)) {
    return 0
  }
  return tree.children.reduce((sum, child) => sum + countReused(child, previous), 0)
}

export function measureReuse(parser: Parser, before: string): ReuseDemo {
  const middle = before.indexOf('\n', Math.floor(before.length / 2)) + 1
  const after = `${before.slice(0, middle)} ${before.slice(middle)}`

  const previousTree = parser.parse(before)
  const fragments = TreeFragment.applyChanges(TreeFragment.addTree(previousTree), [
    diff(before, after),
  ])
  const previous = new Set<Tree | TreeBuffer>()
  collectSubtrees(previousTree, previous)
  const reused = countReused(parser.parse(after, fragments), previous)
  return {
    length: after.length,
    reused,
    percent: Math.floor((reused / after.length) * 100),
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
      html: renderHighlight(text, tree, siteRules, node.from, to),
      node: node.name,
      isError: containsError(node),
    })
  }
  return rows
}

const SHARED_RUNTIME = new Set(['@lezer/common', '@lezer/lr', '@lezer/highlight'])

export async function measurePackageSize(entry: string): Promise<number> {
  const bundle = await rolldown({
    input: entry,
    external: (id) => SHARED_RUNTIME.has(id),
    logLevel: 'silent',
  })
  const { output } = await bundle.generate({ format: 'esm', minify: true })
  await bundle.close()
  const code = output.map((chunk) => (chunk.type === 'chunk' ? chunk.code : '')).join('')
  return brotliCompressSync(code, {
    params: { [constants.BROTLI_PARAM_QUALITY]: constants.BROTLI_MAX_QUALITY },
  }).length
}
