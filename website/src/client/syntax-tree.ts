import {
  defineCustomElement,
  defineProps,
  registerCustomElement,
  useEffect,
  type HostElement,
} from '@aria-ui/core'

import { findCurrentRow, renderTreeRows } from '../lib/tree.ts'

import { query } from './query.ts'
import { playgroundContext, type ParseResult } from './store.ts'

function setupSyntaxTree(host: HostElement): void {
  const getStore = playgroundContext.consume(host)
  let rendered: ParseResult | undefined

  const getRow = (index: number) => {
    return host.querySelector<HTMLElement>(`[data-index="${CSS.escape(String(index))}"]`)
  }
  const findRow = (target: EventTarget | null) => {
    const button = (target as Element).closest<HTMLElement>('[data-index]')
    return button ? getStore()?.result.get()?.rows[Number(button.dataset.index)] : undefined
  }
  const setTabStop = (button: HTMLElement | null) => {
    if (button) {
      host.querySelector('[tabindex="0"]')?.setAttribute('tabindex', '-1')
      button.tabIndex = 0
    }
  }
  const preview = (event: Event) => getStore()?.hover.set(findRow(event.target))
  const clear = () => getStore()?.hover.set(undefined)

  host.addEventListener('pointerover', preview)
  host.addEventListener('focusin', preview)
  host.addEventListener('pointerleave', clear)
  host.addEventListener('focusout', clear)
  host.addEventListener('click', (event) => {
    const row = findRow(event.target)
    if (row) {
      getStore()?.select(row)
    }
  })
  host.addEventListener('keydown', (event) => {
    const index = Number((event.target as HTMLElement).dataset.index)
    const last = host.querySelectorAll('[data-index]').length - 1
    const target = (
      {
        ArrowDown: Math.min(index + 1, last),
        ArrowUp: Math.max(index - 1, 0),
        Home: 0,
        End: last,
      } as Partial<Record<string, number>>
    )[event.key]
    const button = target === undefined ? null : getRow(target)
    if (button) {
      event.preventDefault()
      setTabStop(button)
      button.focus()
    }
  })

  useEffect(host, () => {
    const store = getStore()
    const result = store?.result.get()
    const pos = store?.selection.get().from
    if (!store || !result || pos === undefined) {
      return
    }
    const index = findCurrentRow(result.rows, pos)
    if (rendered !== result) {
      rendered = result
      query(host, 'tree').innerHTML = renderTreeRows(result.rows, result.text, index)
      store.hover.set(undefined)
      return
    }
    const current = host.querySelector('[aria-current]')
    const next = getRow(index)
    if (current === next) {
      return
    }
    current?.removeAttribute('aria-current')
    next?.setAttribute('aria-current', 'true')
    if (!host.contains(document.activeElement)) {
      setTabStop(next)
    }
  })
}

class SyntaxTreeElement extends defineCustomElement(setupSyntaxTree, defineProps({})) {}

registerCustomElement('lg-syntax-tree', SyntaxTreeElement)
