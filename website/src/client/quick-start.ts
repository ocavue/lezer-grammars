import { fillText } from '../lib/quick-start.ts'

function selectTab(root: HTMLElement, id: string, focus: boolean): void {
  for (const tab of root.querySelectorAll<HTMLElement>('[role="tab"]')) {
    const selected = tab.dataset.tab === id
    tab.setAttribute('aria-selected', String(selected))
    tab.tabIndex = selected ? 0 : -1
    const panel = document.getElementById(tab.getAttribute('aria-controls') ?? '')
    if (panel) {
      panel.hidden = !selected
    }
    if (selected && focus) {
      tab.focus()
    }
  }
}

function selectLanguage(root: HTMLElement, id: string): void {
  for (const span of root.querySelectorAll<HTMLElement>('[data-lang]')) {
    span.textContent = id
  }
  for (const button of root.querySelectorAll<HTMLElement>('[data-copy-template]')) {
    button.dataset.copy = fillText(button.dataset.copyTemplate ?? '', id)
  }
  for (const link of root.querySelectorAll<HTMLAnchorElement>('[data-href-template]')) {
    link.href = fillText(link.dataset.hrefTemplate ?? '', id)
  }
}

export function setupQuickStart(): void {
  const root = document.querySelector<HTMLElement>('[data-quick-start]')
  const select = root?.querySelector<HTMLSelectElement>('[data-quick-start-select]')
  if (!root || !select) {
    return
  }
  const tabs = [...root.querySelectorAll<HTMLElement>('[role="tab"]')]

  select.addEventListener('change', () => selectLanguage(root, select.value))
  selectLanguage(root, select.value)

  root.addEventListener('click', (event) => {
    const tab = (event.target as Element).closest<HTMLElement>('[role="tab"]')
    if (tab?.dataset.tab) {
      selectTab(root, tab.dataset.tab, false)
    }
  })
  root.addEventListener('keydown', (event) => {
    const index = tabs.findIndex((tab) => tab === event.target)
    if (index === -1) {
      return
    }
    const targets: Record<string, number> = {
      ArrowRight: (index + 1) % tabs.length,
      ArrowLeft: (index - 1 + tabs.length) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    }
    const target = targets[event.key]
    if (target !== undefined) {
      event.preventDefault()
      selectTab(root, tabs[target].dataset.tab ?? '', true)
    }
  })

  for (const link of document.querySelectorAll<HTMLElement>('[data-quick-start-tab]')) {
    link.addEventListener('click', () => selectTab(root, link.dataset.quickStartTab ?? '', false))
  }
}
