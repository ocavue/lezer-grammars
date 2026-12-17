import { ContextTracker, ExternalTokenizer, type InputStream } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { LF, CR, SPACE, TAB, HASH, LT, GT, SINGLE_QUOTE, DOUBLE_QUOTE, SLASH } from './unicode.ts'

export const start: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (input.next < 0 || [SPACE, TAB, LF, CR, HASH].includes(input.next)) return
    if (input.next === LT && stack.canShift(terms.XML)) {
      const length = xmlLength(input)
      if (length) {
        input.advance(length)
        input.acceptToken(terms.XML)
      }
      return
    }
    let line = ''
    while (input.peek(line.length) >= 0 && ![LF, CR].includes(input.peek(line.length))) {
      line += String.fromCharCode(input.peek(line.length))
    }
    const section =
      /^\[(QueryStringParams|Query|FormParams|Form|MultipartFormData|Multipart|Cookies|BasicAuth|Options|Asserts|Captures)\](?=\s*(?:#|$))/.exec(
        line,
      )
    if (section) {
      input.advance(section[0].length)
      input.acceptToken(
        section[1] === 'Asserts'
          ? terms.AssertSection
          : section[1] === 'Captures'
            ? terms.CaptureSection
            : terms.SectionName,
      )
      return
    }
    const method = /^([A-Z]+(?:\/[\d.]+)?)(?:\s|#|$)/.exec(line)?.[1]
    if (method) {
      input.advance(method.length)
      input.acceptToken(/^HTTP(?:\/|$)/.test(method) ? terms.HttpVersion : terms.Method)
    } else if (stack.canShift(terms.Property)) {
      const length = propertyLength(line)
      if (length > 0) {
        input.advance(length)
        input.acceptToken(terms.Property)
      }
    }
  },
  { contextual: true },
)

function propertyLength(line: string): number {
  let template = false
  let quote = ''
  for (let i = 0; i < line.length; i++) {
    const char = line.charAt(i)
    if (char === '\\') {
      if (!template && line.startsWith('\\u{', i)) {
        const end = line.indexOf('}', i + 3)
        if (end < 0 || !/^[a-f0-9]+$/i.test(line.slice(i + 3, end))) return 0
        i = end
      } else i++
    } else if (quote) {
      if (char === quote) quote = ''
    } else if (template) {
      if (char === '"' || char === '/') quote = char
      else if (line.startsWith('}}', i)) {
        template = false
        i++
      }
    } else if (line.startsWith('{{', i)) {
      template = true
      i++
    } else if (char === ':') {
      return i
    } else if (!/[\p{L}\p{N}_.@$[\]-]/u.test(char)) {
      return 0
    }
  }
  return 0
}

export const recovery: ContextTracker<number> = new ContextTracker<number>({
  start: 0,
  shift(previous, term, stack, input) {
    if (term === terms.Method && stack.pos > input.pos) return stack.pos
    return previous === input.pos && stack.pos > input.pos ? stack.pos : -1
  },
  reuse(previous, node, stack) {
    return previous < 0 ? -1 : stack.pos
  },
  hash(previous) {
    return (previous < 0 ? 1 : 0) * 0x10000
  },
})

function xmlLength(input: InputStream): number {
  const elements: string[] = []
  let pos = 0
  function at(text: string): boolean {
    for (let i = 0; i < text.length; i++) {
      if (input.peek(pos + i) !== text.charCodeAt(i)) return false
    }
    return true
  }
  while (input.peek(pos) >= 0) {
    if (input.peek(pos) !== LT) {
      pos++
      continue
    }
    const marker = at('<!--') ? '-->' : at('<![CDATA[') ? ']]>' : at('<?') ? '?>' : null
    if (marker) {
      pos += 2
      while (input.peek(pos) >= 0 && !at(marker)) pos++
      if (input.peek(pos) < 0) return 0
      pos += marker.length
      continue
    }
    const declaration = at('<!')
    const closing = at('</')
    pos += closing ? 2 : 1
    let name = ''
    while (input.peek(pos) >= 0 && !/[\s/>]/.test(String.fromCharCode(input.peek(pos)))) {
      name += String.fromCharCode(input.peek(pos++))
    }
    if (!name) return 0
    let quote = 0
    while (input.peek(pos) >= 0) {
      const char = input.peek(pos)
      if (quote) {
        if (char === quote) quote = 0
      } else if (char === DOUBLE_QUOTE || char === SINGLE_QUOTE) quote = char
      else if (char === GT) break
      else if (char === LT) return 0
      pos++
    }
    if (input.peek(pos) < 0) return 0
    const empty = input.peek(pos - 1) === SLASH
    pos++
    if (declaration) continue
    if (closing) {
      if (elements.pop() !== name) return 0
    } else if (!empty) elements.push(name)
    if (elements.length === 0) return pos
  }
  return 0
}
