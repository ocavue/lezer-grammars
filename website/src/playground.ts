import type { Parser, Tree } from '@lezer/common'
import { highlightTree, tagHighlighter, tags } from '@lezer/highlight'

import { classes as css, themes } from './styles'

const parsers = import.meta.glob<{ parser: Parser }>('../../packages/lezer-grammars/src/*.ts')
const highlighter = tagHighlighter([
  { tag: [tags.keyword, tags.operator, tags.heading], class: css('purple') },
  { tag: [tags.string, tags.url, tags.inserted], class: css('green') },
  { tag: [tags.number, tags.atom, tags.bool, tags.literal, tags.deleted], class: css('red') },
  { tag: [tags.propertyName, tags.variableName, tags.link, tags.tagName], class: css('blue') },
  {
    tag: [tags.typeName, tags.className, tags.attributeName, tags.regexp, tags.meta],
    class: css('amber'),
  },
  { tag: tags.comment, class: css('comment') },
])

function element<T extends HTMLElement = HTMLElement>(id: string) {
  return document.getElementById(id) as T
}
const code = element<HTMLTextAreaElement>('code')
const highlight = element('highlight')
const lines = element('lines')
const language = element<HTMLSelectElement>('language')
const filter = element<HTMLInputElement>('filter')
const entries = Array.from(document.querySelectorAll<HTMLElement>('[data-language]'))
const reset = element<HTMLButtonElement>('reset')
const resetHistory = new Map<string, string>()
const drafts = new Map<string, string>()
let parser: Parser | undefined
let tree: Tree | undefined
let active = ''
let sample = ''
let timer: number

function syncScroll() {
  highlight.scrollTop = code.scrollTop
  highlight.scrollLeft = code.scrollLeft
  lines.scrollTop = code.scrollTop
}

function position() {
  const offset = code.selectionDirection === 'backward' ? code.selectionStart : code.selectionEnd
  const prefix = code.value.slice(0, offset)
  const path = element('path')
  const names = []
  for (
    let node = tree?.resolveInner(offset, offset === 0 ? 1 : -1);
    node;
    node = node.parent ?? undefined
  ) {
    names.push(node.name)
  }
  element('leaf').textContent = names.shift() ?? ''
  element('parents').textContent = names.length > 0 ? names.reverse().join(' › ') + ' › ' : ''
  path.scrollLeft = path.scrollWidth
  element('position').textContent =
    `Ln ${prefix.split('\n').length}, Col ${prefix.length - prefix.lastIndexOf('\n')}`
}

function render() {
  const text = code.value
  const undo = resetHistory.has(active)
  reset.disabled = !undo && text === sample
  reset.title = undo ? 'Undo reset' : 'Reset sample'
  reset.setAttribute('aria-label', reset.title)
  element('reset-label').textContent = undo ? 'Undo' : 'Reset'
  element('reset-icon').hidden = undo
  element('undo-icon').hidden = !undo
  const fragment = document.createDocumentFragment()
  let offset = 0
  tree = parser?.parse(text)
  if (tree) {
    highlightTree(tree, highlighter, (from, to, classes) => {
      const span = document.createElement('span')
      span.className = classes
      span.textContent = text.slice(from, to)
      fragment.append(text.slice(offset, from), span)
      offset = to
    })
  }
  fragment.append(text.slice(offset) + '\n')
  highlight.replaceChildren(fragment)
  lines.textContent = text
    .split('\n')
    .map((_, index) => index + 1)
    .join('\n')
  syncScroll()
  position()
}

function status(message?: string) {
  clearTimeout(timer)
  element('live').hidden = !parser || !!message
  element('message').textContent = message ?? (parser ? 'Live highlighting' : 'Parser unavailable')
  if (message) timer = window.setTimeout(() => status(), 2000)
}

async function selectLanguage() {
  const current =
    entries.find((entry) => entry.dataset.language === location.hash.slice(1)) ??
    entries.find((entry) => entry.dataset.language === 'javascript') ??
    entries[0]
  const { language: id, file, text } = current.dataset
  if (!id || text == null) return
  if (current.hidden) {
    filter.value = ''
    filterLanguages()
  }
  if (id === active) return
  if (active) drafts.set(active, code.value)
  active = id
  language.value = id
  for (const entry of entries) {
    const link = entry.querySelector('a')!
    const selected = entry === current
    link.className = selected ? css('item', 'selected') : css('item')
    link.setAttribute('aria-current', String(selected))
    entry.querySelector<HTMLElement>('span:last-child')!.hidden = !selected
  }
  const list = element('list')
  const item = current.getBoundingClientRect()
  const bounds = list.getBoundingClientRect()
  if (item.top < bounds.top || item.bottom > bounds.bottom) {
    list.scrollTop += item.top - bounds.top
  }
  element('file').textContent = file ?? id
  element('docs').textContent = language.selectedOptions[0].text + ' docs'
  element<HTMLAnchorElement>('source').href =
    'https://github.com/prosekit/lezer-grammars/tree/master/grammars/' + id
  code.setAttribute('aria-label', language.selectedOptions[0].text + ' code')
  sample = text
  parser = undefined
  code.value = drafts.get(id) ?? sample
  code.setSelectionRange(0, 0)
  code.scrollTo(0, 0)
  render()
  clearTimeout(timer)
  element('live').hidden = true
  element('message').textContent = 'Loading…'
  try {
    const module = await parsers[`../../packages/lezer-grammars/src/${id}.ts`]()
    if (active !== id) return
    parser = module.parser
    render()
  } catch {
    if (active !== id) return
    parser = undefined
    render()
  }
  status()
}

function filterLanguages() {
  const query = filter.value.trim().toLowerCase()
  for (const entry of entries) entry.hidden = !entry.textContent.toLowerCase().includes(query)
  const count = entries.filter((entry) => !entry.hidden).length
  element('count').textContent = String(count)
  element('empty').hidden = !!count
}
filter.oninput = filterLanguages
filter.onkeydown = (event) => {
  if (event.isComposing || event.key !== 'Enter') return
  event.preventDefault()
  entries
    .find((entry) => !entry.hidden)
    ?.querySelector('a')
    ?.click()
}
element('list').onclick = (event) => {
  if (event.detail === 0 && event.target instanceof Element && event.target.closest('a'))
    code.focus()
}
element('skip').onclick = () => code.focus()
language.onchange = () => {
  location.hash = language.value
}
window.addEventListener('hashchange', selectLanguage)
code.oninput = () => {
  resetHistory.delete(active)
  render()
}
code.onscroll = syncScroll
code.addEventListener('selectionchange', position)
reset.onclick = () => {
  const previous = resetHistory.get(active)
  if (previous == null) resetHistory.set(active, code.value)
  else resetHistory.delete(active)
  code.value = previous ?? sample
  code.setSelectionRange(0, 0)
  code.scrollTo(0, 0)
  render()
  status(previous == null ? 'Sample reset' : 'Draft restored')
  if (reset.disabled) code.focus()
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
