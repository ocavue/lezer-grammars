import {
  defineCustomElement,
  defineProps,
  registerCustomElement,
  useEffect,
  type HostElement,
} from '@aria-ui/core'

import { playgroundContext } from './store.ts'

function setupSampleSelect(host: HostElement): void {
  const getStore = playgroundContext.consume(host)
  const getSelect = () => host.querySelector('select')

  host.addEventListener('change', () => {
    getStore()?.load(getSelect()?.selectedOptions[0]?.dataset.text ?? '')
  })

  useEffect(host, () => {
    const select = getSelect()
    if (select && getStore()?.result.get()) {
      select.disabled = false
    }
  })
}

class SampleSelectElement extends defineCustomElement(setupSampleSelect, defineProps({})) {}

registerCustomElement('lg-sample-select', SampleSelectElement)
