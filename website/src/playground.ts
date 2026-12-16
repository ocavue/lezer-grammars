import type { Parser } from '@lezer/common'

import { code, render, status } from './editor'
import { element } from './element'
import { getLoader } from './parsers'
import { classes as css, themes } from './styles'

const language = element<HTMLSelectElement>('language')
const filter = element<HTMLInputElement>('filter')
const reset = element<HTMLButtonElement>('reset')
const entries = Array.from(document.querySelectorAll<HTMLElement>('[data-language]'), (row) => {
  const { language: id, name, file, text } = row.dataset
  if (!id || !name || !file || text == null) throw new Error('Incomplete grammar entry')
  const link = row.querySelector('a')!
  const check = row.querySelector<HTMLElement>('[data-check]')!
  const search = (id + ' ' + name).toLowerCase()
  link.onclick = (event) => {
    if (event.detail === 0) code.focus()
  }
  return {
    id,
    name,
    file,
    text,
    row,
    link,
    check,
    search,
    draft: text,
    undo: undefined as string | undefined,
  }
})
type Entry = (typeof entries)[number]
const fallback = entries.find((entry) => entry.id === 'javascript') ?? entries[0]
let active: Entry
let parser: Parser | undefined
let loading = false

function updateEditor() {
  const undo = active.undo != null
  reset.disabled = !undo && code.value === active.text
  reset.title = undo ? 'Undo reset' : 'Reset sample'
  reset.setAttribute('aria-label', reset.title)
  element('reset-label').textContent = undo ? 'Undo' : 'Reset'
  element('reset-icon').hidden = undo
  element('undo-icon').hidden = !undo
  render(parser, loading)
}

function mark(entry: Entry, selected: boolean) {
  entry.link.className = selected ? css('item', 'selected') : css('item')
  entry.link.setAttribute('aria-current', String(selected))
  entry.check.hidden = !selected
}

const list = element('list')
function revealLanguage() {
  if (active.row.hidden || !list.clientHeight) return
  const item = active.row.getBoundingClientRect()
  const bounds = list.getBoundingClientRect()
  if (item.top < bounds.top || item.bottom > bounds.bottom) list.scrollTop += item.top - bounds.top
}
new ResizeObserver(revealLanguage).observe(list)

async function selectLanguage() {
  const id = location.hash.slice(1)
  const current = entries.find((entry) => entry.id === id) ?? fallback
  if (current.row.hidden) {
    filter.value = ''
    filterLanguages()
  }
  if (current === active) return
  if (active) {
    active.draft = code.value
    mark(active, false)
  }
  active = current
  mark(active, true)
  language.value = active.id
  revealLanguage()
  element('file').textContent = active.file
  element('docs').textContent = active.name + ' docs'
  element<HTMLAnchorElement>('source').href =
    'https://github.com/prosekit/lezer-grammars/tree/master/grammars/' + active.id
  code.setAttribute('aria-label', active.name + ' code')
  parser = undefined
  loading = true
  setCode(active.draft)
  const module = await getLoader(active.id)().catch(() => undefined)
  if (active !== current) return
  loading = false
  parser = module?.parser
  updateEditor()
}

function setCode(text: string) {
  code.value = text
  code.setSelectionRange(0, 0)
  code.scrollTo(0, 0)
  updateEditor()
}

function filterLanguages() {
  const query = filter.value.trim().toLowerCase()
  let count = 0
  for (const entry of entries) {
    entry.row.hidden = !entry.search.includes(query)
    if (!entry.row.hidden) count++
  }
  element('count').textContent = String(count)
  element('empty').hidden = count > 0
}
filter.oninput = filterLanguages
filter.onkeydown = (event) => {
  if (event.isComposing || event.key !== 'Enter') return
  event.preventDefault()
  entries.find((entry) => !entry.row.hidden)?.link.click()
}
element('skip').onclick = () => code.focus()
language.onchange = () => {
  location.hash = language.value
}
window.addEventListener('hashchange', selectLanguage)
code.oninput = () => {
  active.undo = undefined
  updateEditor()
}
reset.onclick = () => {
  const previous = active.undo
  active.undo = previous == null ? code.value : undefined
  setCode(previous ?? active.text)
  status(previous == null ? 'Sample reset' : 'Draft restored')
}
element('copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText(code.value)
    status('Copied!')
  } catch {
    code.select()
    status('Select Copy to finish')
  }
}
function setTheme(isDark: boolean) {
  document.body.className = isDark ? themes.dark : themes.light
  element('theme').setAttribute('aria-pressed', String(isDark))
  element('sun').hidden = !isDark
  element('moon').hidden = isDark
}
element('theme').onclick = () => {
  const isDark = document.body.className !== themes.dark
  setTheme(isDark)
  try {
    localStorage.setItem('theme', isDark ? 'dark' : 'light')
  } catch {
    return
  }
}
setTheme(document.body.className === themes.dark)
void selectLanguage()

const guide = element('guide')
const usage = element('usage')
function toggleGuide() {
  usage.hidden = !usage.hidden
  guide.setAttribute('aria-expanded', String(!usage.hidden))
  guide.textContent = usage.hidden ? 'Quick start' : 'Hide guide'
  if (usage.hidden) guide.focus()
  else usage.scrollIntoView({ block: 'nearest' })
}
element('try-ini').onclick = () => {
  filter.value = ''
  filterLanguages()
  toggleGuide()
  code.focus({ preventScroll: true })
  code.scrollIntoView({ block: 'center' })
}
guide.onclick = toggleGuide
element('close').onclick = toggleGuide

for (const button of document.querySelectorAll<HTMLButtonElement>('[data-copy]')) {
  const source = element(button.dataset.copy!)
  const feedback = button.querySelector<HTMLElement>('[data-feedback]')!
  const icon = feedback.firstElementChild!
  let timeout: number
  button.onclick = async () => {
    try {
      await navigator.clipboard.writeText(source.textContent)
      feedback.textContent = '✓'
    } catch {
      window.getSelection()?.selectAllChildren(source)
      feedback.textContent = 'Select Copy'
    }
    clearTimeout(timeout)
    timeout = window.setTimeout(() => {
      feedback.replaceChildren(icon)
    }, 1600)
  }
}
