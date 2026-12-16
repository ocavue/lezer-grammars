import {
  createSignal,
  defineCustomElement,
  defineProps,
  onMount,
  registerCustomElement,
  useEffect,
  type HostElement,
} from '@aria-ui/core'

import { countLines, getColumn, renderLineNumbers } from '../lib/editor.ts'
import { collectTokens } from '../lib/highlight.ts'
import { syntaxStyles, type TokenName } from '../styles/syntax.styles.ts'

import { query } from './query.ts'
import { playgroundContext } from './store.ts'

const HIGHLIGHTS = Object.fromEntries(
  Object.keys(syntaxStyles).map((name) => [name, new Highlight()]),
) as Record<TokenName, Highlight>
for (const [name, highlight] of Object.entries(HIGHLIGHTS)) {
  CSS.highlights.set(`syntax-${name}`, highlight)
}
const TREE_HOVER = new Highlight()
CSS.highlights.set('tree-hover', TREE_HOVER)

function createRange(node: Node, from: number, to: number): StaticRange {
  return new StaticRange({
    startContainer: node,
    startOffset: from,
    endContainer: node,
    endOffset: to,
  })
}

function setupEditor(host: HostElement): void {
  const getStore = playgroundContext.consume(host)
  const textNode = createSignal<Node | null>(null)
  let input: HTMLTextAreaElement
  let highlight: HTMLElement
  let caret: HTMLElement
  let gutter: HTMLElement | null
  let activeLine: HTMLElement | null
  let tabSize: number
  let painted: Array<[Highlight, StaticRange]> = []
  let hovered: StaticRange | undefined

  onMount(host, () => {
    input = query<HTMLTextAreaElement>(host, 'input')
    highlight = query(host, 'highlight')
    caret = query(host, 'caret')
    gutter = host.querySelector('[data-gutter]')
    activeLine = host.querySelector('[data-active-line]')
    tabSize = Number(getComputedStyle(caret).tabSize) || 4

    const syncSelection = () => {
      getStore()?.selection.set({ from: input.selectionStart, to: input.selectionEnd })
    }
    const setActive = (active: boolean) => {
      if (activeLine) {
        activeLine.hidden = !active
      }
    }
    let frame = 0
    const controller = new AbortController()
    const options = { signal: controller.signal }
    input.addEventListener(
      'input',
      () => {
        getStore()?.parse()
        syncSelection()
      },
      options,
    )
    input.addEventListener('scroll', () => input.scrollTo(0, 0), options)
    input.addEventListener('focus', () => setActive(true), options)
    input.addEventListener('blur', () => setActive(false), options)
    document.addEventListener(
      'selectionchange',
      () => {
        if (document.activeElement === input) {
          frame ||= requestAnimationFrame(() => {
            frame = 0
            syncSelection()
          })
        }
      },
      options,
    )
    host.addEventListener(
      'pointerdown',
      (event) => {
        if (event.target === host || event.target === gutter) {
          event.preventDefault()
          input.focus()
        }
      },
      options,
    )
    return () => {
      cancelAnimationFrame(frame)
      controller.abort()
    }
  })

  useEffect(host, () => {
    getStore()?.setInput(input)
  })

  useEffect(host, () => {
    const result = getStore()?.result.get()
    if (!result) {
      return
    }
    input.readOnly = false
    highlight.textContent = result.text
    for (const [set, range] of painted) {
      set.delete(range)
    }
    painted = []
    const node = highlight.firstChild
    if (node) {
      for (const token of collectTokens(result.text, result.tree, result.errors)) {
        const range = createRange(node, token.from, token.to)
        HIGHLIGHTS[token.name].add(range)
        painted.push([HIGHLIGHTS[token.name], range])
      }
    }
    textNode.set(node)
    if (gutter) {
      gutter.textContent = renderLineNumbers(countLines(result.text, result.text.length))
    }
  })

  useEffect(host, () => {
    const range = getStore()?.hover.get()
    const node = textNode.get()
    if (hovered) {
      TREE_HOVER.delete(hovered)
    }
    hovered = range && node ? createRange(node, range.from, range.to) : undefined
    if (hovered) {
      TREE_HOVER.add(hovered)
    }
  })

  let revealed = false
  useEffect(host, () => {
    const store = getStore()
    const text = store?.result.get()?.text
    const pos = store?.selection.get().from
    if (text === undefined || pos === undefined) {
      return
    }
    const line = countLines(text, pos) - 1
    caret.style.translate = `${getColumn(text, pos, tabSize)}ch ${line}lh`
    if (activeLine) {
      activeLine.style.translate = `0 ${line}lh`
    }
    if (revealed) {
      caret.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    }
    revealed = true
  })
}

class EditorElement extends defineCustomElement(setupEditor, defineProps({})) {}

registerCustomElement('lg-editor', EditorElement)
