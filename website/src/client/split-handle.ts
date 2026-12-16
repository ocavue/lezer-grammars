import {
  defineCustomElement,
  defineProps,
  onMount,
  registerCustomElement,
  type HostElement,
} from '@aria-ui/core'

import { INSPECTOR_WIDTH_KEY, INSPECTOR_WIDTH_PROPERTY } from '../styles/split.ts'

const STEP_PX = 16
const LARGE_STEP_PX = 64

function setupSplitHandle(host: HostElement): void {
  const html = document.documentElement
  const getInspector = () => host.nextElementSibling as HTMLElement

  const resize = (width: number) => {
    html.style.setProperty(INSPECTOR_WIDTH_PROPERTY, `${Math.round(width)}px`)
    const clamped = getInspector().offsetWidth
    html.style.setProperty(INSPECTOR_WIDTH_PROPERTY, `${clamped}px`)
    localStorage.setItem(INSPECTOR_WIDTH_KEY, String(clamped))
  }

  host.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) {
      return
    }
    event.preventDefault()
    host.setPointerCapture(event.pointerId)
    host.dataset.dragging = ''
    const width = getInspector().offsetWidth + event.clientX
    const controller = new AbortController()
    host.addEventListener('pointermove', (move) => resize(width - move.clientX), {
      signal: controller.signal,
    })
    host.addEventListener(
      'lostpointercapture',
      () => {
        delete host.dataset.dragging
        controller.abort()
      },
      { signal: controller.signal },
    )
  })
  host.addEventListener('keydown', (event) => {
    const step = event.shiftKey ? LARGE_STEP_PX : STEP_PX
    const width = (
      {
        ArrowLeft: getInspector().offsetWidth + step,
        ArrowRight: getInspector().offsetWidth - step,
        Home: host.parentElement?.clientWidth ?? 0,
        End: 0,
      } as Partial<Record<string, number>>
    )[event.key]
    if (width !== undefined) {
      event.preventDefault()
      resize(width)
    }
  })
  host.addEventListener('dblclick', () => {
    html.style.removeProperty(INSPECTOR_WIDTH_PROPERTY)
    localStorage.removeItem(INSPECTOR_WIDTH_KEY)
  })

  onMount(host, () => {
    const editor = host.previousElementSibling as HTMLElement
    const inspector = getInspector()
    const observer = new ResizeObserver(() => {
      const share = editor.offsetWidth / (editor.offsetWidth + inspector.offsetWidth)
      host.setAttribute('aria-valuenow', String(Math.round(share * 100)))
    })
    observer.observe(editor)
    observer.observe(inspector)
    return () => observer.disconnect()
  })
}

class SplitHandleElement extends defineCustomElement(setupSplitHandle, defineProps({})) {}

registerCustomElement('lg-split-handle', SplitHandleElement)
