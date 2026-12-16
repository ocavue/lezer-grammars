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
    let count = 0
    for (const item of items) {
      const match = (item.dataset.filterText ?? '').includes(query)
      item.hidden = !match
      if (match) {
        count++
      }
    }
    if (empty) {
      empty.hidden = count > 0
    }
  }

  input.addEventListener('input', update)
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      visibleLinks()[0]?.click()
    } else if (event.key === 'ArrowDown') {
      event.preventDefault()
      visibleLinks()[0]?.focus()
    }
  })
  root.addEventListener('keydown', (event) => {
    const target = event.target
    if (
      !(target instanceof HTMLAnchorElement) ||
      (event.key !== 'ArrowDown' && event.key !== 'ArrowUp')
    ) {
      return
    }
    const links = visibleLinks()
    const index = links.indexOf(target)
    if (index === -1) {
      return
    }
    event.preventDefault()
    if (event.key === 'ArrowUp' && index === 0) {
      input.focus()
    } else {
      links[index + (event.key === 'ArrowDown' ? 1 : -1)]?.focus()
    }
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
