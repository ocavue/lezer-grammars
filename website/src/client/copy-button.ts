import {
  defineCustomElement,
  defineProps,
  registerCustomElement,
  type HostElement,
  type State,
} from '@aria-ui/core'

import { query } from './query.ts'

interface CopyButtonProps {
  text: string
}

const RESET_DELAY_MS = 1600

function setupCopyButton(host: HostElement, state: State<CopyButtonProps>): void {
  let timer: ReturnType<typeof setTimeout> | undefined

  const show = (copied: boolean): void => {
    query(host, 'copy-idle').hidden = copied
    query(host, 'copy-done').hidden = !copied
    const announcer = document.querySelector('[data-announcer]')
    if (announcer) {
      announcer.textContent = copied ? 'Copied to clipboard' : ''
    }
  }

  const copy = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(state.text.get())
    } catch {
      return
    }
    clearTimeout(timer)
    show(true)
    timer = setTimeout(() => show(false), RESET_DELAY_MS)
  }

  host.addEventListener('click', () => void copy())
}

class CopyButtonElement extends defineCustomElement(
  setupCopyButton,
  defineProps<CopyButtonProps>({ text: { default: '', attribute: 'text', type: 'string' } }),
) {}

registerCustomElement('lg-copy-button', CopyButtonElement)
