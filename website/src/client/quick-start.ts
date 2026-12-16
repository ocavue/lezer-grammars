import { fillText } from '../lib/placeholder.ts'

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
  const lang = new URLSearchParams(location.search).get('lang')
  if (lang && [...select.options].some((option) => option.value === lang)) {
    select.value = lang
  }
  selectLanguage(root, select.value)
  for (const radio of root.querySelectorAll<HTMLInputElement>('input[name="scenario"]')) {
    if (`#${radio.value}` === location.hash) {
      radio.checked = true
    }
    radio.addEventListener('change', () => {
      const url = new URL(location.href)
      url.hash = radio.value
      history.replaceState(null, '', url)
    })
  }
  select.addEventListener('change', () => {
    selectLanguage(root, select.value)
    const url = new URL(location.href)
    url.searchParams.set('lang', select.value)
    history.replaceState(null, '', url)
  })
}
