function setupFilter(root: HTMLElement): void {
  const input = root.querySelector<HTMLInputElement>('[data-filter-input]')
  const items = [...root.querySelectorAll<HTMLElement>('[data-filter-item]')]
  const empty = root.querySelector<HTMLElement>('[data-filter-empty]')
  if (!input) {
    return
  }

  const visibleLinks = (): HTMLAnchorElement[] => {
    return items.filter((item) => !item.hidden).flatMap((item) => [...item.querySelectorAll('a')])
  }

  const update = (): void => {
    const query = input.value.trim().toLowerCase()
    for (const item of items) {
      item.hidden = !(item.dataset.filterText ?? '').includes(query)
    }
    if (empty) {
      empty.hidden = items.some((item) => !item.hidden)
    }
  }

  input.addEventListener('input', update)
  root.addEventListener('keydown', (event) => {
    if (event.isComposing) {
      return
    }
    if (event.key === 'Enter' && event.target === input) {
      visibleLinks()[0]?.click()
      return
    }
    if (event.key !== 'ArrowDown' && (event.key !== 'ArrowUp' || event.target === input)) {
      return
    }
    const stops: HTMLElement[] = [input, ...visibleLinks()]
    const index = stops.findIndex((stop) => stop === event.target)
    if (index === -1) {
      return
    }
    event.preventDefault()
    stops[index + (event.key === 'ArrowDown' ? 1 : -1)]?.focus()
  })
  update()
}

function isEditable(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLInputElement ||
    target instanceof HTMLTextAreaElement ||
    (target instanceof HTMLElement && target.isContentEditable)
  )
}

function focusFirstFilter(): void {
  for (const input of document.querySelectorAll<HTMLInputElement>('[data-filter-input]')) {
    const popover = input.closest<HTMLElement>('[popover]')
    if (input.checkVisibility()) {
      input.focus()
      return
    }
    if (popover) {
      popover.showPopover()
      input.focus()
      return
    }
  }
}

export function setupFilters(): void {
  for (const root of document.querySelectorAll<HTMLElement>('[data-filter]')) {
    setupFilter(root)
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
}
