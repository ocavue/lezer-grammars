import { ContextTracker, ExternalTokenizer, type InputStream } from '@lezer/lr'

import { dialects } from './dialects.ts'
import * as terms from './parser.gen.terms.ts'
import { AT, BACKSLASH, CR, HASH, LF, PIPE, QUOTES, TICKS } from './unicode.ts'

const kinds = [
  terms.FeatureKeyword,
  terms.RuleKeyword,
  terms.BackgroundKeyword,
  terms.ScenarioKeyword,
  terms.OutlineKeyword,
  terms.ExamplesKeyword,
  terms.StepKeyword,
]
interface Language {
  id: number
  words: { text: string; term: number }[]
}

const languages = new Map<string, Language>(
  Object.entries(dialects).map(([name, groups], id) => {
    const words = groups
      .flatMap((group, i) => {
        return group.map((word) => ({
          text: kinds[i] === terms.StepKeyword ? word : word + ':',
          term: kinds[i],
        }))
      })
      .sort((a, b) => b.text.length - a.text.length)
    return [name, { id, words }]
  }),
)
const english = languages.get('en')!

function line(input: InputStream) {
  let text = ''
  for (let i = 0; ; i++) {
    const c = input.peek(i)
    if (c < 0 || c === LF || c === CR) return text
    text += String.fromCharCode(c)
  }
}

const languagePattern = /^#\s*language\s*:\s*([a-zA-Z_-]+)\s*$/u

function directive(input: InputStream) {
  const match = languagePattern.exec(line(input))
  return match && languages.get(match[1])
}

export const dialect: ContextTracker<Language> = new ContextTracker<Language>({
  start: english,
  hash: (context) => context.id * 0x10000,
  shift(context, term, _stack, input) {
    return term === terms.Language ? (directive(input) ?? context) : context
  },
  reuse(context, node, _stack, input) {
    return node.type.id === terms.Language ? (directive(input) ?? context) : context
  },
})

export const lines: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    const c = input.next
    const emit = (term: number, n: number) => {
      input.advance(n)
      input.acceptToken(term)
    }
    const inline = stack.canShift(terms.end)
    if (c < 0 || c === LF || c === CR) {
      if (inline) input.acceptToken(terms.end)
      else if (stack.canShift(terms.tagEnd)) input.acceptToken(terms.tagEnd)
      else if (c >= 0) emit(terms.space, 1)
      return
    }
    if (/\s/u.test(String.fromCharCode(c))) {
      let n = 1
      while (
        input.peek(n) !== LF &&
        input.peek(n) !== CR &&
        /\s/u.test(String.fromCharCode(input.peek(n)))
      )
        n++
      return emit(terms.space, n)
    }
    if (stack.canShift(terms.Pipe)) {
      if (c === PIPE) return emit(terms.Pipe, 1)
      let n = 0
      let size = 0
      while (true) {
        const ch = input.peek(n)
        if (ch < 0 || ch === LF || ch === CR || ch === PIPE) {
          return emit(ch === PIPE ? terms.Cell : terms.trailing, size)
        }
        n++
        if (ch === BACKSLASH && [PIPE, BACKSLASH].includes(input.peek(n))) n++
        if (!/\s/u.test(String.fromCharCode(ch))) size = n
      }
    }
    if (inline) {
      if (stack.canShift(terms.Title)) return emit(terms.Title, line(input).trimEnd().length)
      if (stack.canShift(terms.MediaType))
        return emit(terms.MediaType, line(input).trimEnd().length)
      return
    }
    const text = line(input)
    if (stack.canShift(terms.quoteEnd))
      return text.startsWith(QUOTES)
        ? emit(terms.quoteEnd, text.trimEnd().length)
        : emit(terms.quotedLine, text.length)
    if (stack.canShift(terms.tickEnd))
      return text.startsWith(TICKS)
        ? emit(terms.tickEnd, text.trimEnd().length)
        : emit(terms.tickLine, text.length)
    if (c === HASH) {
      const match = stack.canShift(terms.Language) && languagePattern.exec(text)
      if (match) {
        if (!languages.has(match[1])) return
        return emit(terms.Language, text.length)
      }
      return emit(terms.Comment, text.length)
    }
    if (c === AT) return emit(terms.Tag, /^@[^@\s]*/u.exec(text)![0].length)
    if (stack.canShift(terms.tagEnd)) return emit(terms.Description, text.trimEnd().length)
    if (c === PIPE && stack.canShift(terms.firstPipe)) return emit(terms.firstPipe, 1)
    if (text.startsWith(QUOTES) && stack.canShift(terms.quotes)) return emit(terms.quotes, 3)
    if (text.startsWith(TICKS) && stack.canShift(terms.ticks)) return emit(terms.ticks, 3)
    const language = stack.context as Language
    for (const { text: word, term } of language.words) {
      if (text.startsWith(word) && (term !== terms.StepKeyword || stack.canShift(term)))
        return emit(term, word.trimEnd().length)
    }
    emit(terms.Description, text.trimEnd().length)
  },
  { contextual: true },
)
