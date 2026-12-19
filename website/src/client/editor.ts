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
import { renderThemed } from '../lib/theme-render.ts'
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

function createRange(root: Node, from: number, to: number): StaticRange {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  let startContainer = root
  let startOffset = 0
  let endContainer = root
  let endOffset = 0
  let pos = 0
  let found = false
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const end = pos + (node.nodeValue?.length ?? 0)
    if (!found && from <= end) {
      found = true
      startContainer = node
      startOffset = from - pos
    }
    if (to <= end) {
      endContainer = node
      endOffset = to - pos
      break
    }
    pos = end
  }
  return new StaticRange({ startContainer, startOffset, endContainer, endOffset })
}

function setupEditor(host: HostElement): void {
  const getStore = playgroundContext.consume(host)
  const rendered = createSignal(0)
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
    const theme = getStore()?.theme.get()
    input.readOnly = false
    if (theme) {
      highlight.innerHTML = renderThemed(result.text, result.tree, theme)
    } else {
      highlight.textContent = result.text
    }
    for (const [set, range] of painted) {
      set.delete(range)
    }
    painted = []
    for (const token of collectTokens(result.text, result.tree, result.errors)) {
      if (!theme || token.name === 'error') {
        const range = createRange(highlight, token.from, token.to)
        HIGHLIGHTS[token.name].add(range)
        painted.push([HIGHLIGHTS[token.name], range])
      }
    }
    rendered.set(rendered.get() + 1)
    if (gutter) {
      gutter.textContent = renderLineNumbers(countLines(result.text, result.text.length))
    }
  })

  useEffect(host, () => {
    const range = getStore()?.hover.get()
    rendered.get()
    if (hovered) {
      TREE_HOVER.delete(hovered)
    }
    hovered = range ? createRange(highlight, range.from, range.to) : undefined
    if (hovered) {
      TREE_HOVER.add(hovered)
    }
  })

  useEffect(host, () => {
    const theme = getStore()?.theme.get()
    const faint = theme ? `color-mix(in srgb, ${theme.fg} 60%, transparent)` : ''
    host.style.colorScheme = theme?.type ?? ''
    host.style.backgroundColor = theme?.bg ?? ''
    highlight.style.color = theme?.fg ?? ''
    input.style.caretColor = theme?.fg ?? ''
    if (gutter) {
      gutter.style.backgroundColor = theme?.bg ?? ''
      gutter.style.color = faint
    }
    if (activeLine) {
      activeLine.style.backgroundColor = theme
        ? `color-mix(in srgb, ${theme.fg} 8%, transparent)`
        : ''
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
