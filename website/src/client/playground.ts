import { TreeFragment, type Parser, type Tree } from '@lezer/common'

import { playgroundStyles as styles } from '../components/Playground.styles.ts'
import {
  collectErrors,
  describeErrors,
  escapeHTML,
  collectTokens,
  renderHighlight,
  renderLineNumbers,
  type ErrorRange,
} from '../lib/highlight.ts'
import { syntaxStyles, type TokenName } from '../lib/syntax.styles.ts'
import {
  ACTIVE_ROW_CLASS,
  findPath,
  flattenTree,
  renderTreeRows,
  ROW_CLASS,
  type TreeRow,
} from '../lib/tree.ts'
import { focus, getClassName } from '../styles/shared.ts'

const HIGHLIGHTS = new Map<TokenName, Highlight>()
if ('highlights' in CSS) {
  for (const name of Object.keys(syntaxStyles) as TokenName[]) {
    const highlight = new Highlight()
    HIGHLIGHTS.set(name, highlight)
    CSS.highlights.set(`syntax-${name}`, highlight)
  }
}
const TREE_HOVER = 'highlights' in CSS ? new Highlight() : undefined
if (TREE_HOVER) {
  CSS.highlights.set('tree-hover', TREE_HOVER)
}

const parsers = import.meta.glob<Parser>('../../../grammars/*/src/index.ts', { import: 'parser' })

const PATH_ITEM_CLASS = getClassName(styles.pathItem)
const PATH_SEPARATOR = `<span aria-hidden="true" class="${getClassName(styles.pathSeparator)}">›</span>`
const PATH_BUTTON_CLASS = getClassName(styles.pathButton, focus.inset)

function query<T extends Element>(root: Element, selector: string): T {
  const element = root.querySelector<T>(selector)
  if (!element) {
    throw new Error(`Missing ${selector}`)
  }
  return element
}

function formatDuration(ms: number): string {
  if (ms < 0.1) {
    return '<0.1 ms'
  }
  return `${ms < 10 ? ms.toFixed(1) : Math.round(ms)} ms`
}

function countLines(text: string, end: number): number {
  let lines = 1
  for (
    let index = text.indexOf('\n');
    index !== -1 && index < end;
    index = text.indexOf('\n', index + 1)
  ) {
    lines++
  }
  return lines
}

function diff(before: string, after: string) {
  const max = Math.min(before.length, after.length)
  let start = 0
  while (start < max && before.charCodeAt(start) === after.charCodeAt(start)) {
    start++
  }
  let end = 0
  while (
    end < max - start &&
    before.charCodeAt(before.length - 1 - end) === after.charCodeAt(after.length - 1 - end)
  ) {
    end++
  }
  return { fromA: start, toA: before.length - end, fromB: start, toB: after.length - end }
}

class Playground {
  private readonly input: HTMLTextAreaElement
  private readonly highlight: HTMLElement
  private readonly gutter: HTMLElement
  private readonly scroller: HTMLElement
  private readonly activeLine: HTMLElement
  private readonly caret: HTMLElement
  private readonly tabSize: number
  private readonly parseInfo: HTMLElement
  private readonly errorButton: HTMLButtonElement
  private readonly errorCount: HTMLElement
  private readonly resetButton: HTMLButtonElement
  private readonly path: HTMLElement
  private readonly treeList: HTMLElement
  private readonly treeScroller: HTMLElement
  private readonly sampleSelect: HTMLSelectElement
  private readonly samples: Record<string, string>

  private initial: string
  private text: string
  private tree: Tree
  private fragments: readonly TreeFragment[]
  private errors: ErrorRange[] = []
  private rows: TreeRow[] = []
  private lineCount = 0
  private activeRow: HTMLElement | undefined
  private tabStop: HTMLElement | undefined
  private frame = 0
  private treeDirty = true
  private revealPending = false

  constructor(
    root: HTMLElement,
    private readonly parser: Parser,
  ) {
    this.input = query(root, '[data-input]')
    this.highlight = query(root, '[data-highlight] code')
    this.gutter = query(root, '[data-gutter]')
    this.scroller = query(root, '[data-scroller]')
    this.activeLine = query(root, '[data-active-line]')
    this.caret = query(root, '[data-caret]')
    this.tabSize = Number(getComputedStyle(this.caret).tabSize) || 4
    this.parseInfo = query(root, '[data-parse-info]')
    this.errorButton = query(root, '[data-error-button]')
    this.errorCount = query(root, '[data-error-count]')
    this.resetButton = query(root, '[data-reset]')
    this.path = query(root, '[data-path]')
    this.treeList = query(root, '[data-tree]')
    this.treeScroller = query(root, '[data-tree-scroller]')
    this.sampleSelect = query(root, '[data-sample]')
    this.samples = JSON.parse(query(root, '[data-samples]').textContent ?? '{}') as Record<
      string,
      string
    >

    this.initial = this.input.defaultValue
    this.text = this.input.value
    const start = performance.now()
    this.tree = parser.parse(this.text)
    this.showParseTime(performance.now() - start)
    this.fragments = TreeFragment.addTree(this.tree)

    this.renderCode()
    this.input.readOnly = false
    this.sampleSelect.disabled = false
    this.listen()
  }

  private listen(): void {
    this.input.addEventListener('input', () => this.onInput())
    this.input.addEventListener('scroll', () => {
      this.input.scrollTop = 0
      this.input.scrollLeft = 0
    })
    this.input.addEventListener('focus', () => {
      this.activeLine.hidden = false
      this.schedule()
    })
    this.input.addEventListener('blur', () => {
      this.activeLine.hidden = true
    })
    document.addEventListener('selectionchange', () => {
      if (document.activeElement === this.input) {
        this.revealPending = true
        this.schedule()
      }
    })
    this.scroller.addEventListener('pointerdown', (event) => {
      if (event.target === this.scroller || this.gutter.contains(event.target as Node)) {
        event.preventDefault()
        this.input.focus()
      }
    })
    this.resetButton.addEventListener('click', () => this.reset())
    this.sampleSelect.addEventListener('change', () => this.loadSample())
    this.treeList.addEventListener('pointerover', (event) => this.previewRow(event.target))
    this.treeList.addEventListener('focusin', (event) => this.previewRow(event.target))
    this.treeList.addEventListener('pointerleave', () => TREE_HOVER?.clear())
    this.treeList.addEventListener('focusout', () => TREE_HOVER?.clear())
    this.treeList.addEventListener('keydown', (event) => this.onTreeKeydown(event))
    this.errorButton.addEventListener('click', () => this.selectNextError())
    this.treeList.addEventListener('click', (event) => {
      const button = (event.target as Element).closest<HTMLElement>('[data-index]')
      const row = button && this.rows[Number(button.dataset.index)]
      if (row) {
        this.select(row.from, row.to)
      }
    })
    this.path.addEventListener('click', (event) => {
      const button = (event.target as Element).closest<HTMLElement>('[data-from]')
      if (button) {
        this.select(Number(button.dataset.from), Number(button.dataset.to))
      }
    })
  }

  private onInput(): void {
    const next = this.input.value
    const change = diff(this.text, next)
    this.text = next
    this.fragments = TreeFragment.applyChanges(this.fragments, [change])
    const start = performance.now()
    this.tree = this.parser.parse(next, this.fragments)
    this.showParseTime(performance.now() - start)
    this.fragments = TreeFragment.addTree(this.tree, this.fragments)
    this.renderCode()
    this.revealPending = true
  }

  private showParseTime(ms: number): void {
    this.parseInfo.textContent = `Parsed in ${formatDuration(ms)}`
  }

  private renderCode(): void {
    this.errors = collectErrors(this.tree)
    this.paint()

    const lineCount = countLines(this.text, this.text.length)
    if (lineCount !== this.lineCount) {
      this.lineCount = lineCount
      this.gutter.textContent = renderLineNumbers(lineCount)
    }

    const count = this.errors.length
    this.errorCount.textContent = describeErrors(count)
    this.errorButton.disabled = count === 0
    this.resetButton.disabled = this.text === this.initial
    this.treeDirty = true
    this.schedule()
  }

  private paint(): void {
    if (!('highlights' in CSS)) {
      this.highlight.innerHTML = renderHighlight(this.text, this.tree, this.errors)
      return
    }
    this.highlight.textContent = this.text
    const node = this.highlight.firstChild
    for (const highlight of HIGHLIGHTS.values()) {
      highlight.clear()
    }
    TREE_HOVER?.clear()
    if (!node) {
      return
    }
    for (const token of collectTokens(this.text, this.tree, this.errors)) {
      HIGHLIGHTS.get(token.name)?.add(
        new StaticRange({
          startContainer: node,
          startOffset: token.from,
          endContainer: node,
          endOffset: token.to,
        }),
      )
    }
  }

  private schedule(): void {
    if (this.frame) {
      return
    }
    this.frame = requestAnimationFrame(() => {
      this.frame = 0
      if (this.treeDirty) {
        this.treeDirty = false
        this.renderTree()
      }
      this.renderCursor()
      if (this.revealPending) {
        this.revealPending = false
        this.caret.scrollIntoView({ block: 'nearest', inline: 'nearest' })
      }
    })
  }

  private renderTree(): void {
    this.rows = flattenTree(this.tree)
    this.treeList.innerHTML = renderTreeRows(this.rows, this.text, true)
    this.activeRow = undefined
    this.tabStop = undefined
    this.setTabStop(this.getRowButton(0))
  }

  private renderCursor(): void {
    const pos = this.input.selectionStart
    const line = countLines(this.text, pos) - 1
    this.activeLine.style.translate = `0 ${line}lh`
    this.caret.style.translate = `${this.getColumn(pos)}ch ${line}lh`

    this.path.innerHTML = findPath(this.tree, pos)
      .map((node, index) => {
        return `<li class="${PATH_ITEM_CLASS}">${index > 0 ? PATH_SEPARATOR : ''}<button type="button" class="${PATH_BUTTON_CLASS}" data-from="${node.from}" data-to="${node.to}">${escapeHTML(node.type.name)}</button></li>`
      })
      .join('')

    let index = -1
    for (const [i, row] of this.rows.entries()) {
      if (row.from > pos) {
        break
      }
      if (row.to >= pos) {
        index = i
      }
    }
    const next = this.getRowButton(index)
    if (next === this.activeRow) {
      return
    }
    if (this.activeRow) {
      this.activeRow.className = ROW_CLASS
      this.activeRow.removeAttribute('aria-current')
    }
    this.activeRow = next
    if (next) {
      next.className = ACTIVE_ROW_CLASS
      next.setAttribute('aria-current', 'true')
      if (!this.treeList.contains(document.activeElement)) {
        this.setTabStop(next)
      }
      this.revealRow(next)
    }
  }

  private getColumn(pos: number): number {
    let column = 0
    for (let index = this.text.lastIndexOf('\n', pos - 1) + 1; index < pos; index++) {
      column =
        this.text[index] === '\t'
          ? (Math.floor(column / this.tabSize) + 1) * this.tabSize
          : column + 1
    }
    return column
  }

  private getRowButton(index: number): HTMLElement | undefined {
    const button = this.treeList.children[index]?.firstElementChild
    return button instanceof HTMLElement && button.dataset.index ? button : undefined
  }

  private setTabStop(button: HTMLElement | undefined): void {
    if (!button || button === this.tabStop) {
      return
    }
    this.tabStop?.setAttribute('tabindex', '-1')
    button.setAttribute('tabindex', '0')
    this.tabStop = button
  }

  private onTreeKeydown(event: KeyboardEvent): void {
    const current = (event.target as Element).closest<HTMLElement>('[data-index]')
    if (!current) {
      return
    }
    const index = Number(current.dataset.index)
    const last =
      Math.min(this.rows.length, this.treeList.querySelectorAll('[data-index]').length) - 1
    const targets: Record<string, number> = {
      ArrowDown: Math.min(index + 1, last),
      ArrowUp: Math.max(index - 1, 0),
      Home: 0,
      End: last,
    }
    const target = targets[event.key]
    if (target === undefined) {
      return
    }
    event.preventDefault()
    const button = this.getRowButton(target)
    this.setTabStop(button)
    button?.focus()
  }

  private previewRow(target: EventTarget | null): void {
    const button = target instanceof Element ? target.closest<HTMLElement>('[data-index]') : null
    const row = button && this.rows[Number(button.dataset.index)]
    const node = this.highlight.firstChild
    if (!TREE_HOVER || !row || !node) {
      return
    }
    TREE_HOVER.clear()
    TREE_HOVER.add(
      new StaticRange({
        startContainer: node,
        startOffset: row.from,
        endContainer: node,
        endOffset: row.to,
      }),
    )
  }

  private loadSample(): void {
    const text = this.samples[this.sampleSelect.value]
    if (text === undefined) {
      return
    }
    this.initial = text
    this.input.value = text
    this.input.setSelectionRange(0, 0)
    this.onInput()
  }

  private revealRow(row: HTMLElement): void {
    const scroller = this.treeScroller
    const top = row.offsetTop
    if (
      top < scroller.scrollTop ||
      top + row.offsetHeight > scroller.scrollTop + scroller.clientHeight
    ) {
      scroller.scrollTop = top - scroller.clientHeight / 2
    }
  }

  private select(from: number, to: number): void {
    this.input.focus({ preventScroll: true })
    this.input.setSelectionRange(from, to)
    this.revealPending = true
    this.schedule()
  }

  private selectNextError(): void {
    const pos = this.input.selectionEnd
    const error = this.errors.find((range) => range.from > pos) ?? this.errors[0]
    if (error) {
      this.select(error.from, error.to)
    }
  }

  private reset(): void {
    this.input.focus({ preventScroll: true })
    this.input.select()
    if (!document.execCommand('insertText', false, this.initial)) {
      this.input.value = this.initial
      this.onInput()
    }
    this.input.setSelectionRange(0, 0)
  }
}

export function setupPlaygrounds(): void {
  for (const root of document.querySelectorAll<HTMLElement>('[data-playground]')) {
    const load = parsers[`../../../grammars/${root.dataset.playground}/src/index.ts`]
    void load?.().then((parser) => new Playground(root, parser))
  }
}
