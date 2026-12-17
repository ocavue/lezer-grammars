import { ContextTracker, ExternalTokenizer, type InputStream } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  AT,
  OPEN_PAREN,
  CLOSE_PAREN,
  CR,
  LF,
  SLASH,
  STAR,
  LOWER_A,
  LOWER_Z,
  SPACE,
  TAB,
} from './unicode.ts'

function line(input: InputStream): string {
  let text = ''
  while (input.next >= 0 && input.next !== LF) {
    text += String.fromCharCode(input.next)
    input.advance()
  }
  return text.trim()
}

export const heredoc: ExternalTokenizer = new ExternalTokenizer((input) => {
  if (input.next !== AT || input.peek(1) !== OPEN_PAREN) return
  input.advance(2)
  let header = ''
  for (let ch = input.peek(0); ch !== CLOSE_PAREN; ch = input.advance()) {
    if (ch < 0 || ch === LF) return
    header += String.fromCharCode(ch)
  }
  const label = header
    .split(/[:/]/, 1)[0]
    ?.trim()
    .replace(/^"(.+)"$/, '$1')
  if (!label) return
  input.advance()
  const suffix = line(input)
  if (suffix && suffix !== ',') return
  while (input.peek(0) === LF) {
    input.advance()
    const marker = line(input)
    if (marker.endsWith(label) && /^(?:\|\s*)?(?:-\s*)?$/.test(marker.slice(0, -label.length))) {
      input.acceptToken(terms.Heredoc, input.peek(-1) === CR ? -1 : 0)
      return
    }
  }
})

export const depth: ContextTracker<number> = new ContextTracker<number>({
  start: 0,
  shift: (level, term) => (term === terms.blockStart ? level + 1 : level),
  reduce: (level, term) => (term === terms.Block ? level - 1 : level),
  hash: (level) => level,
})

export const division: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (input.next === SLASH && input.peek(1) !== STAR && stack.canShift(terms.divide)) {
      input.acceptToken(terms.divide, 1)
    }
  },
  { contextual: true },
)

const commands = new Set([
  'include',
  'contain',
  'require',
  'realize',
  'notice',
  'warning',
  'err',
  'debug',
  'info',
  'fail',
  'tag',
  'import',
])

export const command: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (input.next < LOWER_A || input.next > LOWER_Z || !stack.canShift(terms.CommandName)) return
    let word = ''
    while (input.next >= LOWER_A && input.next <= LOWER_Z) {
      word += String.fromCharCode(input.next)
      input.advance()
    }
    if (commands.has(word) && (input.next === SPACE || input.next === TAB)) {
      input.acceptToken(terms.CommandName)
    }
  },
  { contextual: true },
)
