import { TreeFragment, type Parser, type Tree } from '@lezer/common'

import {
  countLines,
  describeErrors,
  diff,
  formatDuration,
  getColumn,
  renderLineNumbers,
} from '../lib/editor.ts'
import { collectErrors, collectTokens, type ErrorRange } from '../lib/highlight.ts'
import { flattenTree, renderPath, renderTreeRows, type TreeRow } from '../lib/tree.ts'
import {
  INSPECTOR_WIDTH_KEY,
  INSPECTOR_WIDTH_PROPERTY,
  PANE_HEIGHT_PROPERTY,
} from '../styles/split.ts'
import { syntaxStyles, type TokenName } from '../styles/syntax.styles.ts'

const STEP_PX = 16
const LARGE_STEP_PX = 64

const HIGHLIGHTS = new Map(
  (Object.keys(syntaxStyles) as TokenName[]).map((name) => [name, new Highlight()]),
)
for (const [name, highlight] of HIGHLIGHTS) {
  CSS.highlights.set(`syntax-${name}`, highlight)
}
const TREE_HOVER = new Highlight()
CSS.highlights.set('tree-hover', TREE_HOVER)

const parsers = import.meta.glob<Parser>('../../../grammars/*/src/index.ts', { import: 'parser' })

function createRange(node: Node, { from, to }: { from: number; to: number }): StaticRange {
  return new StaticRange({
    startContainer: node,
    startOffset: from,
    endContainer: node,
    endOffset: to,
  })
}

function setupEditor(root: HTMLElement, parser: Parser): void {
  const find = <T extends HTMLElement>(name: string): T => {
    const element = root.querySelector<T>(`[data-${CSS.escape(name)}]`)
    if (!element) {
      throw new Error(`Missing data-${name}`)
    }
    return element
  }
  const input = find<HTMLTextAreaElement>('input')
  const highlight = find('highlight')
  const scroller = find('scroller')
  const gutter = find('gutter')
  const activeLine = find('active-line')
  const caret = find('caret')
  const parseInfo = find('parse-info')
  const errorButton = find<HTMLButtonElement>('error-button')
  const resetButton = find<HTMLButtonElement>('reset')
  const path = find('path')
  const treeList = find('tree')
  const sampleSelect = find<HTMLSelectElement>('sample')
  const tabSize = Number(getComputedStyle(caret).tabSize) || 4

  let initial = input.defaultValue
  let text = ''
  let tree: Tree
  let fragments: readonly TreeFragment[] = []
  let errors: ErrorRange[] = []
  let rows: TreeRow[] = []
  let frame = 0
  let revealPending = false

  const findRow = (target: EventTarget | null) => {
    const button = (target as Element).closest<HTMLElement>('[data-index]')
    return button ? rows[Number(button.dataset.index)] : undefined
  }
  const getRowButton = (index: number) => {
    return treeList.querySelector<HTMLElement>(`[data-index="${CSS.escape(String(index))}"]`)
  }
  const setTabStop = (button: HTMLElement | null) => {
    if (button) {
      treeList.querySelector('[tabindex="0"]')?.setAttribute('tabindex', '-1')
      button.tabIndex = 0
    }
  }

  const renderCursor = () => {
    const pos = input.selectionStart
    const line = countLines(text, pos) - 1
    activeLine.style.translate = `0 ${line}lh`
    caret.style.translate = `${getColumn(text, pos, tabSize)}ch ${line}lh`
    path.innerHTML = renderPath(tree, pos)

    const current = treeList.querySelector('[aria-current]')
    const next = getRowButton(rows.findLastIndex((row) => row.from <= pos && row.to >= pos))
    if (current === next) {
      return
    }
    current?.removeAttribute('aria-current')
    next?.setAttribute('aria-current', 'true')
    if (!treeList.contains(document.activeElement)) {
      setTabStop(next)
    }
  }

  const schedule = (reveal = false) => {
    revealPending ||= reveal
    frame ||= requestAnimationFrame(() => {
      frame = 0
      renderCursor()
      if (revealPending) {
        revealPending = false
        caret.scrollIntoView({ block: 'nearest', inline: 'nearest' })
      }
    })
  }

  const paint = () => {
    highlight.textContent = text
    for (const highlight of HIGHLIGHTS.values()) {
      highlight.clear()
    }
    TREE_HOVER.clear()
    const node = highlight.firstChild
    if (node) {
      for (const token of collectTokens(text, tree, errors)) {
        HIGHLIGHTS.get(token.name)?.add(createRange(node, token))
      }
    }
  }

  const parse = (reveal: boolean) => {
    fragments = TreeFragment.applyChanges(fragments, [diff(text, input.value)])
    text = input.value
    const start = performance.now()
    tree = parser.parse(text, fragments)
    parseInfo.textContent = `Parsed in ${formatDuration(performance.now() - start)}`
    fragments = TreeFragment.addTree(tree, fragments)
    errors = collectErrors(tree)
    paint()
    gutter.textContent = renderLineNumbers(countLines(text, text.length))
    errorButton.textContent = describeErrors(errors.length)
    errorButton.disabled = errors.length === 0
    resetButton.disabled = text === initial
    rows = flattenTree(tree)
    treeList.innerHTML = renderTreeRows(rows, text, true)
    setTabStop(getRowButton(0))
    schedule(reveal)
  }

  const select = (from: number, to: number) => {
    input.focus({ preventScroll: true })
    input.setSelectionRange(from, to)
    schedule(true)
  }

  const previewRow = (event: Event) => {
    const row = findRow(event.target)
    if (row && highlight.firstChild) {
      TREE_HOVER.clear()
      TREE_HOVER.add(createRange(highlight.firstChild, row))
    }
  }

  input.addEventListener('input', () => parse(true))
  input.addEventListener('scroll', () => input.scrollTo(0, 0))
  input.addEventListener('focus', () => {
    activeLine.hidden = false
    schedule()
  })
  input.addEventListener('blur', () => {
    activeLine.hidden = true
  })
  document.addEventListener('selectionchange', () => {
    if (document.activeElement === input) {
      schedule(true)
    }
  })
  scroller.addEventListener('pointerdown', (event) => {
    if (event.target === scroller || event.target === gutter) {
      event.preventDefault()
      input.focus()
    }
  })
  resetButton.addEventListener('click', () => {
    input.focus({ preventScroll: true })
    input.select()
    if (!document.execCommand('insertText', false, initial)) {
      input.value = initial
      parse(true)
    }
    input.setSelectionRange(0, 0)
  })
  sampleSelect.addEventListener('change', () => {
    initial = sampleSelect.selectedOptions[0]?.dataset.text ?? ''
    input.value = initial
    input.setSelectionRange(0, 0)
    parse(true)
  })
  errorButton.addEventListener('click', () => {
    const error = errors.find((range) => range.from > input.selectionEnd) ?? errors[0]
    if (error) {
      select(error.from, error.to)
    }
  })
  treeList.addEventListener('pointerover', previewRow)
  treeList.addEventListener('focusin', previewRow)
  treeList.addEventListener('pointerleave', () => TREE_HOVER.clear())
  treeList.addEventListener('focusout', () => TREE_HOVER.clear())
  treeList.addEventListener('click', (event) => {
    const row = findRow(event.target)
    if (row) {
      select(row.from, row.to)
    }
  })
  treeList.addEventListener('keydown', (event) => {
    const index = Number((event.target as HTMLElement).dataset.index)
    const last = treeList.querySelectorAll('[data-index]').length - 1
    const target = (
      {
        ArrowDown: Math.min(index + 1, last),
        ArrowUp: Math.max(index - 1, 0),
        Home: 0,
        End: last,
      } as Partial<Record<string, number>>
    )[event.key]
    const button = target === undefined ? null : getRowButton(target)
    if (button) {
      event.preventDefault()
      setTabStop(button)
      button.focus()
    }
  })
  path.addEventListener('click', (event) => {
    const button = (event.target as Element).closest<HTMLElement>('[data-from]')
    if (button) {
      select(Number(button.dataset.from), Number(button.dataset.to))
    }
  })

  parse(false)
  input.readOnly = false
  sampleSelect.disabled = false
}

function setupSplit(handle: HTMLElement): void {
  const editor = handle.previousElementSibling as HTMLElement
  const inspector = handle.nextElementSibling as HTMLElement
  const html = document.documentElement

  const resize = (width: number) => {
    html.style.setProperty(INSPECTOR_WIDTH_PROPERTY, `${Math.round(width)}px`)
    const clamped = inspector.offsetWidth
    html.style.setProperty(INSPECTOR_WIDTH_PROPERTY, `${clamped}px`)
    localStorage.setItem(INSPECTOR_WIDTH_KEY, String(clamped))
  }

  handle.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) {
      return
    }
    event.preventDefault()
    handle.setPointerCapture(event.pointerId)
    handle.dataset.dragging = ''
    const width = inspector.offsetWidth + event.clientX
    const controller = new AbortController()
    handle.addEventListener('pointermove', (move) => resize(width - move.clientX), {
      signal: controller.signal,
    })
    handle.addEventListener(
      'lostpointercapture',
      () => {
        delete handle.dataset.dragging
        controller.abort()
      },
      { signal: controller.signal },
    )
  })
  handle.addEventListener('keydown', (event) => {
    const step = event.shiftKey ? LARGE_STEP_PX : STEP_PX
    const width = (
      {
        ArrowLeft: inspector.offsetWidth + step,
        ArrowRight: inspector.offsetWidth - step,
        Home: handle.parentElement?.clientWidth ?? 0,
        End: 0,
      } as Partial<Record<string, number>>
    )[event.key]
    if (width !== undefined) {
      event.preventDefault()
      resize(width)
    }
  })
  handle.addEventListener('dblclick', () => {
    html.style.removeProperty(INSPECTOR_WIDTH_PROPERTY)
    localStorage.removeItem(INSPECTOR_WIDTH_KEY)
  })

  const observer = new ResizeObserver(() => {
    for (const pane of [editor, inspector]) {
      pane.style.setProperty(PANE_HEIGHT_PROPERTY, `${pane.offsetHeight}px`)
    }
    const share = editor.offsetWidth / (editor.offsetWidth + inspector.offsetWidth)
    handle.setAttribute('aria-valuenow', String(Math.round(share * 100)))
  })
  observer.observe(editor)
  observer.observe(inspector)
}

export function setupPlaygrounds(): void {
  for (const root of document.querySelectorAll<HTMLElement>('[data-playground]')) {
    const load = parsers[`../../../grammars/${root.dataset.playground}/src/index.ts`]
    void load?.().then((parser) => setupEditor(root, parser))
    const handle = root.querySelector<HTMLElement>('[data-split-handle]')
    if (handle) {
      setupSplit(handle)
    }
  }
}
