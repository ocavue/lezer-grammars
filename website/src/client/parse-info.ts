import {
  defineCustomElement,
  defineProps,
  registerCustomElement,
  useEffect,
  type HostElement,
} from '@aria-ui/core'

import { formatDuration } from '../lib/editor.ts'

import { playgroundContext } from './store.ts'

function setupParseInfo(host: HostElement): void {
  const getStore = playgroundContext.consume(host)

  useEffect(host, () => {
    const result = getStore()?.result.get()
    if (result) {
      host.textContent = `Parsed in ${formatDuration(result.duration)}`
    }
  })
}

class ParseInfoElement extends defineCustomElement(setupParseInfo, defineProps({})) {}

registerCustomElement('lg-parse-info', ParseInfoElement)
