import {
  INSPECTOR_WIDTH_KEY,
  INSPECTOR_WIDTH_PROPERTY,
  PANE_HEIGHT_PROPERTY,
} from '../styles/split.ts'

const STEP_PX = 16
const LARGE_STEP_PX = 64

function setWidth(width: number): void {
  document.documentElement.style.setProperty(INSPECTOR_WIDTH_PROPERTY, `${Math.round(width)}px`)
  localStorage.setItem(INSPECTOR_WIDTH_KEY, String(Math.round(width)))
}

function resetWidth(): void {
  document.documentElement.style.removeProperty(INSPECTOR_WIDTH_PROPERTY)
  localStorage.removeItem(INSPECTOR_WIDTH_KEY)
}

function setupHandle(handle: HTMLElement): void {
  const workbench = handle.parentElement
  const editor = handle.previousElementSibling
  const inspector = handle.nextElementSibling
  if (!workbench || !(editor instanceof HTMLElement) || !(inspector instanceof HTMLElement)) {
    return
  }

  const limits = () => {
    const min = parseFloat(getComputedStyle(inspector).minWidth)
    const max =
      workbench.clientWidth - handle.offsetWidth - parseFloat(getComputedStyle(editor).minWidth)
    return { min, max }
  }
  const resize = (width: number) => {
    const { min, max } = limits()
    setWidth(Math.min(Math.max(width, min), max))
    updateAria()
  }
  const updateAria = () => {
    const { min, max } = limits()
    handle.setAttribute('aria-valuemin', String(Math.round(min)))
    handle.setAttribute('aria-valuemax', String(Math.round(max)))
    handle.setAttribute('aria-valuenow', String(Math.round(inspector.offsetWidth)))
  }

  handle.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) {
      return
    }
    event.preventDefault()
    handle.setPointerCapture(event.pointerId)
    handle.dataset.dragging = ''
    const offset = workbench.getBoundingClientRect().right - event.clientX - inspector.offsetWidth
    const controller = new AbortController()
    handle.addEventListener(
      'pointermove',
      (move) => resize(workbench.getBoundingClientRect().right - move.clientX - offset),
      { signal: controller.signal },
    )
    const stop = () => {
      delete handle.dataset.dragging
      controller.abort()
    }
    handle.addEventListener('pointerup', stop, { signal: controller.signal })
    handle.addEventListener('pointercancel', stop, { signal: controller.signal })
  })

  handle.addEventListener('keydown', (event) => {
    const step = event.shiftKey ? LARGE_STEP_PX : STEP_PX
    const width = inspector.offsetWidth
    const { min, max } = limits()
    const next = {
      ArrowLeft: width + step,
      ArrowRight: width - step,
      Home: max,
      End: min,
    }[event.key]
    if (next === undefined) {
      return
    }
    event.preventDefault()
    resize(next)
  })

  handle.addEventListener('dblclick', () => {
    resetWidth()
    updateAria()
  })

  new ResizeObserver(updateAria).observe(workbench)

  const panes = new ResizeObserver((entries) => {
    for (const entry of entries) {
      const pane = entry.target as HTMLElement
      pane.style.setProperty(PANE_HEIGHT_PROPERTY, `${pane.offsetHeight}px`)
    }
  })
  panes.observe(editor)
  panes.observe(inspector)
}

export function setupSplit(): void {
  for (const handle of document.querySelectorAll<HTMLElement>('[data-split-handle]')) {
    setupHandle(handle)
  }
}
