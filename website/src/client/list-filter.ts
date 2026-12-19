import {
  defineCustomElement,
  defineProps,
  onMount,
  registerCustomElement,
  type HostElement,
} from '@aria-ui/core'

import { query } from './query.ts'

const finePointer = matchMedia('(pointer: fine)')

function setupListFilter(host: HostElement): void {
  onMount(host, () => {
    const input = query<HTMLInputElement>(host, 'filter-input')
    const items = [...host.querySelectorAll<HTMLElement>('[data-filter-item]')]
    const empty = host.querySelector<HTMLElement>('[data-filter-empty]')

    const getVisibleLinks = (): HTMLAnchorElement[] => {
      return items.filter((item) => !item.hidden).flatMap((item) => [...item.querySelectorAll('a')])
    }

    const update = (): void => {
      const value = input.value.trim().toLowerCase()
      for (const item of items) {
        item.hidden = !(item.dataset.filterText ?? '').includes(value)
      }
      if (empty) {
        empty.hidden = items.some((item) => !item.hidden)
      }
    }

    const controller = new AbortController()
    input.addEventListener('input', update, { signal: controller.signal })
    host.addEventListener(
      'keydown',
      (event) => {
        if (event.isComposing) {
          return
        }
        if (event.key === 'Enter' && event.target === input) {
          const value = input.value.trim().toLowerCase()
          const visible = items.filter((item) => !item.hidden)
          const best =
            visible.find((item) => item.dataset.filterText?.split(' ').includes(value)) ??
            visible.find((item) => item.dataset.filterText?.startsWith(value)) ??
            visible[0]
          best?.querySelector('a')?.click()
          return
        }
        if (event.key !== 'ArrowDown' && (event.key !== 'ArrowUp' || event.target === input)) {
          return
        }
        const stops: HTMLElement[] = [input, ...getVisibleLinks()]
        const index = stops.findIndex((stop) => stop === event.target)
        if (index === -1) {
          return
        }
        event.preventDefault()
        stops[index + (event.key === 'ArrowDown' ? 1 : -1)]?.focus()
      },
      { signal: controller.signal },
    )
    host.addEventListener(
      'toggle',
      (event) => {
        if (event.newState === 'closed') {
          input.value = ''
          update()
        } else if (finePointer.matches) {
          input.focus()
        }
      },
      { signal: controller.signal, capture: true },
    )
    update()
    return () => controller.abort()
  })
}

function isEditable(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLInputElement ||
    target instanceof HTMLTextAreaElement ||
    (target instanceof HTMLElement && target.isContentEditable)
  )
}

function focusFirstFilter(): void {
  const input = document.querySelector<HTMLInputElement>('[data-filter-input]')
  if (!input?.checkVisibility()) {
    const id = input?.closest('[popover]')?.id ?? ''
    document
      .querySelector<HTMLElement>(`[popovertarget="${CSS.escape(id)}"]:not([popovertargetaction])`)
      ?.click()
  }
  input?.focus()
}

document.addEventListener('keydown', (event) => {
  if (
    event.key === '/' &&
    !event.metaKey &&
    !event.ctrlKey &&
    !event.altKey &&
    !isEditable(event.target)
  ) {
    event.preventDefault()
    focusFirstFilter()
  }
})

class ListFilterElement extends defineCustomElement(setupListFilter, defineProps({})) {}

registerCustomElement('lg-list-filter', ListFilterElement)
