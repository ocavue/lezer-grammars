import {
  defineCustomElement,
  defineProps,
  onMount,
  registerCustomElement,
  type HostElement,
  type State,
} from '@aria-ui/core'

import { parsers } from './parsers.ts'
import { playgroundContext, PlaygroundStore } from './store.ts'

interface PlaygroundProps {
  language: string
}

function setupPlayground(host: HostElement, state: State<PlaygroundProps>): void {
  const store = new PlaygroundStore()
  playgroundContext.provide(host, store)
  onMount(host, () => {
    void parsers[state.language.get()]?.().then((parser) => store.setParser(parser))
  })
}

class PlaygroundElement extends defineCustomElement(
  setupPlayground,
  defineProps<PlaygroundProps>({
    language: { default: '', attribute: 'language', type: 'string' },
  }),
) {}

registerCustomElement('lg-playground', PlaygroundElement)
