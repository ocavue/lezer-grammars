import {
  defineCustomElement,
  defineProps,
  registerCustomElement,
  useEffect,
  type HostElement,
} from '@aria-ui/core'

import { playgroundContext } from './store.ts'

function setupResetButton(host: HostElement): void {
  const getStore = playgroundContext.consume(host)

  host.addEventListener('click', () => getStore()?.reset())

  useEffect(host, () => {
    const store = getStore()
    const result = store?.result.get()
    const button = host.querySelector('button')
    if (store && result && button) {
      button.disabled = result.text === store.initial.get()
    }
  })
}

class ResetButtonElement extends defineCustomElement(setupResetButton, defineProps({})) {}

registerCustomElement('lg-reset-button', ResetButtonElement)
