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
    const store = getStore()
    const sample = store?.samples.get()[getSelect()?.selectedIndex ?? 0]
    if (sample) {
      store?.load(sample.text)
    }
  })

  useEffect(host, () => {
    const select = getSelect()
    const samples = getStore()?.samples.get() ?? []
    if (select && samples.length > 0) {
      select.replaceChildren(...samples.map((sample) => new Option(sample.file)))
      select.disabled = false
    }
  })
}

class SampleSelectElement extends defineCustomElement(setupSampleSelect, defineProps({})) {}

registerCustomElement('lg-sample-select', SampleSelectElement)
