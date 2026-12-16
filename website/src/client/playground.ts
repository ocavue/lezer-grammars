import {
  defineCustomElement,
  defineProps,
  onMount,
  registerCustomElement,
  type HostElement,
  type State,
} from '@aria-ui/core'
import type { Parser } from '@lezer/common'

import { playgroundContext, PlaygroundStore } from './store.ts'

interface PlaygroundProps {
  language: string
}

const parsers = import.meta.glob<Parser>('../../../grammars/*/src/index.ts', { import: 'parser' })

function setupPlayground(host: HostElement, state: State<PlaygroundProps>): void {
  const store = new PlaygroundStore()
  playgroundContext.provide(host, store)
  onMount(host, () => {
    const load = parsers[`../../../grammars/${state.language.get()}/src/index.ts`]
    void load?.().then((parser) => store.setParser(parser))
  })
}

class PlaygroundElement extends defineCustomElement(
  setupPlayground,
  defineProps<PlaygroundProps>({
    language: { default: '', attribute: 'language', type: 'string' },
  }),
) {}

registerCustomElement('lg-playground', PlaygroundElement)
