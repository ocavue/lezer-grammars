import { parser as csharp } from '@lezer-grammars/csharp'
import { createBlankedHtmlParser, fillText } from '@lezer-grammars/html'
import {
  IterMode,
  MountedTree,
  NodeProp,
  NodeType,
  Parser,
  Tree,
  TreeFragment,
  parseMixed,
  type Input,
  type NestedParse,
  type PartialParse,
  type SyntaxNode,
  type SyntaxNodeRef,
} from '@lezer/common'
import type { LRParser } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { parser as template } from './parser.gen.ts'
import {
  EQUALS_TEXT,
  IDENTIFIER_FILLER,
  LEFT_BRACE,
  LEFT_BRACKET,
  LEFT_PAREN,
  RIGHT_BRACE,
  RIGHT_BRACKET,
  RIGHT_PAREN,
  SPACE_TEXT,
  STATEMENT_FILLER,
  WORD_FILLER,
} from './unicode.ts'

type Range = { from: number; to: number }

const EXPRESSION_GAP =
  /^@(?:\(|(?!(?:if|for|foreach|while|switch|lock|try|do|using|section)\b)[\p{L}_])/u
const TEMPLATE_GAP = /^@</
const STATEMENT_END = /;\s*$/
const MAX_NESTING = 200
const MAX_HOLDER_RANGES = 256
const MAX_CACHED_LENGTH = 48
const MAX_CACHE_SIZE = 2000
const BLOCK_END = /[;}]\s*$/

const html = createBlankedHtmlParser(
  (input) => (from, to) => {
    const text = input.read(from, to)
    if (!EXPRESSION_GAP.test(text)) return fillText(text, SPACE_TEXT)
    return text.endsWith(EQUALS_TEXT)
      ? fillText(text.slice(0, -1), WORD_FILLER) + EQUALS_TEXT
      : fillText(text, WORD_FILLER)
  },
  true,
)

function fillGap(gap: string): string {
  if (TEMPLATE_GAP.test(gap)) return IDENTIFIER_FILLER.repeat(gap.length)
  if (!EXPRESSION_GAP.test(gap)) return fillText(gap, SPACE_TEXT)
  return IDENTIFIER_FILLER.repeat(gap.length - 1) + STATEMENT_FILLER
}

function isDeep(source: string): boolean {
  let depth = 0
  for (let i = 0; i < source.length; i++) {
    const char = source.charCodeAt(i)
    if (char === LEFT_PAREN || char === LEFT_BRACKET || char === LEFT_BRACE) {
      if (++depth > MAX_NESTING) return true
    } else if (char === RIGHT_PAREN || char === RIGHT_BRACKET || char === RIGHT_BRACE) {
      if (depth > 0) depth--
    }
  }
  return false
}

class FragmentParse implements PartialParse {
  stoppedAt: number | null = null
  private readonly parse: PartialParse
  private readonly extract: (tree: Tree) => Tree
  private readonly from: number
  private readonly to: number
  private readonly offset: number

  constructor(
    parse: PartialParse,
    extract: (tree: Tree) => Tree,
    from: number,
    to: number,
    offset: number,
  ) {
    this.parse = parse
    this.extract = extract
    this.from = from
    this.to = to
    this.offset = offset
  }

  get parsedPos(): number {
    return Math.max(this.from, Math.min(this.to, this.parse.parsedPos - this.offset))
  }

  advance(): Tree | null {
    const tree = this.parse.advance()
    return tree && this.extract(tree)
  }

  stopAt(pos: number): void {
    this.stoppedAt = pos
    this.parse.stopAt(Math.max(0, pos + this.offset))
  }
}

class CSharpFragment extends Parser {
  private readonly prefix: string
  private readonly suffix: string
  private readonly complete: RegExp | null
  private readonly cache = new Map<string, Tree>()

  constructor(prefix: string, suffix: string, complete: RegExp | null) {
    super()
    this.prefix = prefix
    this.suffix = suffix
    this.complete = complete
  }

  createParse(
    input: Input,
    _fragments: readonly TreeFragment[],
    ranges: readonly Range[],
  ): PartialParse {
    const from = ranges[0].from
    const to = ranges.at(-1)!.to
    let source = ''
    let pos = from
    for (const range of ranges) {
      if (range.from > pos) source += fillGap(input.read(pos, range.from))
      source += input.read(range.from, range.to)
      pos = range.to
    }
    const { prefix, cache } = this
    const suffix = this.complete?.test(source) ? '' : this.suffix
    const short = source.length <= MAX_CACHED_LENGTH
    let tree = short ? cache.get(source) : undefined
    if (!tree && isDeep(source)) tree = new Tree(csharp.topNode, [], [], source.length)
    if (!tree && short) {
      tree = extractFragment(csharp.parse(prefix + source + suffix), prefix.length, source.length)
      if (cache.size >= MAX_CACHE_SIZE) cache.clear()
      cache.set(source, tree)
    }
    if (tree) {
      const done = tree
      return { advance: () => done, parsedPos: to, stoppedAt: null, stopAt: () => {} }
    }
    return new FragmentParse(
      csharp.startParse(prefix + source + suffix),
      (parsed) => extractFragment(parsed, prefix.length, source.length),
      from,
      to,
      prefix.length - from,
    )
  }
}

function extractFragment(parsed: Tree, start: number, length: number): Tree {
  if (start === 0 && parsed.length === length) return parsed
  const end = start + length
  const children: Tree[] = []
  const positions: number[] = []
  parsed.iterate({
    enter(node) {
      if (node.from >= start && node.to <= end && node.type.id !== parsed.type.id) {
        if (node.from < node.to) {
          children.push(node.node.toTree())
          positions.push(node.from - start)
        }
        return false
      }
      return undefined
    },
  })
  return new Tree(parsed.type, children, positions, length)
}

const block = new CSharpFragment('', '', null)
const statement = new CSharpFragment('', ';', BLOCK_END)
const expression = new CSharpFragment('', ';', STATEMENT_END)
const members = new CSharpFragment('class _', '', null)
const typeName = new CSharpFragment('', ' _;', null)
const typeParameter = new CSharpFragment('void _<', '>(){}', null)
const constraint = new CSharpFragment('void _<T>() ', '{}', null)
const attribute = new CSharpFragment('', ' class _{}', null)

const codeLeaves = new Set([
  terms.Code,
  terms.implicitCode,
  terms.parenCode,
  terms.stmtHead,
  terms.stmtMore,
  terms.stmtSimple,
  terms.doHead,
  terms.doTail,
  terms.parenOpen,
  terms.unclosedParenOpen,
  terms.blockParenOpen,
  terms.parenClose,
  terms.bracketOpen,
  terms.unclosedBracketOpen,
  terms.bracketClose,
  terms.blockOpen,
  terms.blockClose,
])

const codeGroups = new Set([terms.Block, terms.Parens, terms.BlockParens, terms.Brackets])

function addRange(ranges: Range[], from: number, to: number): void {
  const last = ranges.at(-1)
  if (last?.to === from) last.to = to
  else if (from < to) ranges.push({ from, to })
}

function collectCode(node: SyntaxNode, ranges: Range[]): void {
  for (let child = node.firstChild; child; child = child.nextSibling) {
    const { id } = child.type
    if (codeLeaves.has(id)) addRange(ranges, child.from, child.to)
    else if (codeGroups.has(id)) collectCode(child, ranges)
  }
}

function nestHolder(node: SyntaxNodeRef, parser: Parser): NestedParse | null {
  const ranges: Range[] = []
  collectCode(node.node, ranges)
  if (ranges.length === 0 || ranges.length > MAX_HOLDER_RANGES) return null
  if (ranges.length === 1 && ranges[0].from === node.from && ranges[0].to === node.to) {
    return { parser }
  }
  return { parser, overlay: ranges }
}

function nestCode(node: SyntaxNodeRef): NestedParse | null {
  switch (node.type.id) {
    case terms.Expression:
      return nestHolder(node, expression)
    case terms.StatementBody:
      return nestHolder(node, statement)
    case terms.Parens: {
      const parent = node.node.parent?.type.id
      return parent === terms.ExplicitExpression || parent === terms.DirectiveExpression
        ? nestHolder(node, expression)
        : null
    }
    case terms.Block: {
      const parent = node.node.parent?.type.id
      if (parent === terms.CodeBlock) return nestHolder(node, block)
      return parent === terms.Directive ? nestHolder(node, members) : null
    }
    case terms.AttributeCode:
    case terms.usingCode:
    case terms.injectCode:
    case terms.expressionCode:
      return { parser: expression }
    case terms.typeCode:
      return { parser: typeName }
    case terms.typeParamCode:
      return { parser: typeParameter }
    case terms.constraintCode:
      return { parser: constraint }
    case terms.attributeCode:
      return { parser: attribute }
    default:
      return null
  }
}

const markupLeaves = new Set([
  terms.Text,
  terms.escapedAt,
  terms.OpenTagToken,
  terms.CloseTag,
  terms.StrayCloseTag,
  terms.SelfClosingTagToken,
  terms.ScriptOpenToken,
  terms.ScriptCloseTag,
  terms.tagStart,
  terms.voidStart,
  terms.scriptStart,
  terms.tagText,
  terms.tagEnd,
  terms.selfEnd,
  terms.quoteOpen,
  terms.quoteClose,
  terms.lineEnd,
  terms.sectionTextOpen,
  terms.sectionTextClose,
])

function findMarkup(tree: Tree, base: number): Range[] {
  const ranges: Range[] = []
  const cursor = tree.cursor(IterMode.IgnoreMounts)
  do {
    if (markupLeaves.has(cursor.type.id)) addRange(ranges, base + cursor.from, base + cursor.to)
  } while (cursor.next())
  return ranges
}

function findBody(tree: Tree): number {
  return tree.children.findIndex((child) => child instanceof Tree && child.type.id === terms.Body)
}

function gapAt(ranges: readonly Range[], pos: number): Range | null {
  let low = 0
  let high = ranges.length
  while (low < high) {
    const middle = (low + high) >> 1
    if (ranges[middle].to < pos) low = middle + 1
    else high = middle
  }
  const from = low > 0 ? ranges[low - 1].to : 0
  const to = low < ranges.length ? ranges[low].from : pos
  return from < pos && pos < to ? { from, to } : null
}

function findCoverChanges(
  current: readonly Range[],
  previous: readonly Range[],
  from: number,
  to: number,
): Range[] {
  const edges: number[] = []
  for (const list of [current, previous]) {
    for (const range of list) {
      if (range.to > from && range.from < to) edges.push(range.from, range.to)
    }
  }
  edges.push(from, to)
  edges.sort((a, b) => a - b)
  const changes: Range[] = []
  let currentIndex = 0
  let previousIndex = 0
  for (let i = 0; i + 1 < edges.length; i++) {
    const start = Math.max(edges[i], from)
    const end = Math.min(edges[i + 1], to)
    if (start >= end) continue
    while (currentIndex < current.length && current[currentIndex].to <= start) currentIndex++
    while (previousIndex < previous.length && previous[previousIndex].to <= start) previousIndex++
    const inCurrent = currentIndex < current.length && current[currentIndex].from <= start
    const inPrevious = previousIndex < previous.length && previous[previousIndex].from <= start
    if (inCurrent !== inPrevious) changes.push({ from: start, to: end })
  }
  const gaps = new Map<number, number>()
  for (let i = 1; i < previous.length; i++) gaps.set(previous[i - 1].to, previous[i].from)
  for (let i = 1; i < current.length; i++) {
    const gap = { from: current[i - 1].to, to: current[i].from }
    if (gap.to > from && gap.from < to && gaps.get(gap.from) !== gap.to) changes.push(gap)
  }
  changes.sort((a, b) => a.from - b.from)
  const merged: Range[] = []
  for (const change of changes) {
    const last = merged.at(-1)
    if (last && last.to >= change.from) last.to = Math.max(last.to, change.to)
    else merged.push({ from: Math.max(change.from, from), to: Math.min(change.to, to) })
  }
  return merged
}

const markupStop = new NodeProp<number>({ perNode: true })
const markupSource = new NodeProp<Tree>({ perNode: true })
const CHUNK_SIZE = 32
const chunkType = NodeType.define({ id: 0xffff, name: 'Chunk' })

function chunkTree(tree: Tree): Tree {
  let children: Tree[] = []
  let positions: number[] = []
  for (let child = tree.topNode.firstChild; child; child = child.nextSibling) {
    children.push(child.toTree())
    positions.push(child.from)
  }
  if (children.length <= CHUNK_SIZE) return tree
  while (children.length > CHUNK_SIZE) {
    const nextChildren: Tree[] = []
    const nextPositions: number[] = []
    for (let i = 0; i < children.length; i += CHUNK_SIZE) {
      const from = positions[i]
      const last = Math.min(i + CHUNK_SIZE, children.length) - 1
      nextChildren.push(
        new Tree(
          chunkType,
          children.slice(i, last + 1),
          positions.slice(i, last + 1).map((pos) => pos - from),
          positions[last] + children[last].length - from,
        ),
      )
      nextPositions.push(from)
    }
    children = nextChildren
    positions = nextPositions
  }
  return new Tree(tree.type, children, positions, tree.length, tree.propValues)
}

function findMarkupFragments(
  fragments: readonly TreeFragment[],
  ranges: readonly Range[],
): TreeFragment[] {
  const result: TreeFragment[] = []
  for (const fragment of fragments) {
    const index = findBody(fragment.tree)
    if (index < 0) continue
    const body = fragment.tree.children[index] as Tree
    const mount = body.prop(NodeProp.mounted)
    if (!mount?.overlay || mount.parser !== html) continue
    const source = body.prop(markupSource) ?? mount.tree
    const pos = fragment.tree.positions[index] - fragment.offset
    const start = pos + mount.overlay[0].from
    const first = Math.max(fragment.from, start)
    const stop = body.prop(markupStop)
    const markupEnd = start + source.length
    const last = Math.min(
      fragment.to,
      markupEnd,
      stop === undefined ? markupEnd : stop - fragment.offset,
    )
    const from = Math.max(gapAt(ranges, first)?.to ?? first, ranges[0].from)
    const to = Math.min(gapAt(ranges, last)?.from ?? last, ranges.at(-1)!.to)
    const previous = mount.overlay.map((range) => ({ from: range.from + pos, to: range.to + pos }))
    const changes = findCoverChanges(ranges, previous, from, to)
    let piece = from
    for (let i = 0; i <= changes.length; i++) {
      const end = i === changes.length ? to : changes[i].from
      if (end > piece) {
        const openStart = piece > first || fragment.from >= piece || fragment.openStart
        const openEnd = end < last || fragment.to <= end || fragment.openEnd || stop !== undefined
        result.push(new TreeFragment(piece, end, source, -start, openStart, openEnd))
      }
      if (i < changes.length) piece = changes[i].to
    }
  }
  return result
}

function mountMarkup(
  host: Tree,
  markup: Tree,
  ranges: readonly Range[],
  base: number,
  stop: number | null,
): Tree {
  let index = findBody(host)
  let children = host.children
  if (index < 0) {
    const body = host.topNode.firstChild
    if (body?.type.id !== terms.Body || host.children.length !== 1) return host
    children = [body.toTree()]
    index = 0
  }
  const body = children[index] as Tree
  const start = base + host.positions[index]
  const overlay = ranges.map((range) => ({ from: range.from - start, to: range.to - start }))
  const mounted = new Tree(body.type, body.children, body.positions, body.length, [
    ...body.propValues.filter(([prop]) => prop !== NodeProp.mounted),
    [NodeProp.mounted, new MountedTree(chunkTree(markup), overlay, html)],
    [markupSource, markup],
    ...(stop === null ? [] : [[markupStop, stop] as [NodeProp<number>, number]]),
  ])
  return new Tree(
    host.type,
    children.map((child, i) => (i === index ? mounted : child)),
    host.positions,
    host.length,
    host.propValues,
  )
}

class MarkupParse implements PartialParse {
  stoppedAt: number | null = null
  private readonly base: PartialParse
  private readonly input: Input
  private readonly fragments: readonly TreeFragment[]
  private readonly from: number
  private host: Tree | null = null
  private markup: PartialParse | null = null
  private ranges: Range[] = []

  constructor(
    base: PartialParse,
    input: Input,
    fragments: readonly TreeFragment[],
    ranges: readonly Range[],
  ) {
    this.base = base
    this.input = input
    this.fragments = fragments
    this.from = ranges[0].from
  }

  get parsedPos(): number {
    return this.markup ? this.markup.parsedPos : this.from
  }

  advance(): Tree | null {
    if (!this.host) {
      const host = this.base.advance()
      if (!host) return null
      this.host = host
      this.ranges = findMarkup(host, this.from)
      if (this.ranges.length === 0) return host
      this.markup = html.startParse(
        this.input,
        findMarkupFragments(this.fragments, this.ranges),
        this.ranges,
      )
      if (this.stoppedAt !== null) this.markup.stopAt(this.stoppedAt)
      return null
    }
    const markup = this.markup!.advance()
    return markup && mountMarkup(this.host, markup, this.ranges, this.from, this.stoppedAt)
  }

  stopAt(pos: number): void {
    this.stoppedAt = pos
    if (this.markup) this.markup.stopAt(pos)
    else this.base.stopAt(pos)
  }
}

const nestCodeRanges = parseMixed(nestCode)

export const parser: LRParser = template.configure({
  wrap: (parse, input, fragments, ranges) => {
    return new MarkupParse(
      nestCodeRanges(parse, input, fragments, ranges),
      input,
      fragments,
      ranges,
    )
  },
})
