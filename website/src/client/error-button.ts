import {
  defineCustomElement,
  defineProps,
  registerCustomElement,
  useEffect,
  type HostElement,
} from '@aria-ui/core'

import { describeErrors } from '../lib/editor.ts'

import { playgroundContext } from './store.ts'

function setupErrorButton(host: HostElement): void {
  const getStore = playgroundContext.consume(host)
  const getButton = () => host.querySelector('button')

  host.addEventListener('click', () => {
    const store = getStore()
    const errors = store?.result.get()?.errors ?? []
    const end = store?.selection.get().to ?? 0
    const error = errors.find((range) => range.from > end) ?? errors[0]
    if (error) {
      store?.select(error)
    }
  })

  useEffect(host, () => {
    const errors = getStore()?.result.get()?.errors
    const button = getButton()
    if (errors && button) {
      button.textContent = describeErrors(errors.length)
      button.hidden = errors.length === 0
    }
  })
}

class ErrorButtonElement extends defineCustomElement(setupErrorButton, defineProps({})) {}

registerCustomElement('lg-error-button', ErrorButtonElement)
