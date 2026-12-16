import {
  defineCustomElement,
  defineProps,
  registerCustomElement,
  useEffect,
  type HostElement,
} from '@aria-ui/core'

import { renderPath } from '../lib/tree.ts'

import { query } from './query.ts'
import { playgroundContext } from './store.ts'

function setupTreePath(host: HostElement): void {
  const getStore = playgroundContext.consume(host)

  host.addEventListener('click', (event) => {
    const button = (event.target as Element).closest<HTMLElement>('[data-from]')
    if (button) {
      getStore()?.select({ from: Number(button.dataset.from), to: Number(button.dataset.to) })
    }
  })

  useEffect(host, () => {
    const store = getStore()
    const tree = store?.result.get()?.tree
    const pos = store?.selection.get().from
    if (tree && pos !== undefined) {
      query(host, 'path').innerHTML = renderPath(tree, pos)
    }
  })
}

class TreePathElement extends defineCustomElement(setupTreePath, defineProps({})) {}

registerCustomElement('lg-tree-path', TreePathElement)
