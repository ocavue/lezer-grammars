import { ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { OPEN, PERCENT, SLASH, STAR } from './unicode.ts'

const graphic = /[#$&*\-./:?@\\^\p{Sm}]/u
const words = new Set(['is', 'mod', 'rem', 'div', 'rdiv', 'xor', 'as'])

export const scan: ExternalTokenizer = new ExternalTokenizer((input) => {
  const char = () => String.fromCharCode(input.next)
  const comment = () => input.next === SLASH && input.peek(1) === STAR
  if (comment()) {
    let depth = 0
    do {
      if (comment()) {
        input.advance(2)
        depth++
      } else if (input.next === STAR && input.peek(1) === SLASH) {
        input.advance(2)
        depth--
      } else input.advance()
    } while (depth && input.next >= 0)
    input.acceptToken(terms.BlockComment)
    return
  }
  let text = ''
  if (/[\p{ID_Start}_]/u.test(char())) {
    const variable = /[\p{Lu}_]/u.test(char())
    do {
      text += char()
      input.advance()
    } while (/\p{ID_Continue}/u.test(char()))
    input.acceptToken(
      variable
        ? terms.Variable
        : input.next === OPEN
          ? terms.Functor
          : words.has(text)
            ? terms.Operator
            : terms.Atom,
    )
    return
  }
  if (char() === ';') {
    input.advance()
    input.acceptToken(terms.Operator)
    return
  }
  if (char() === '|' || !graphic.test(char())) return
  do {
    text += char()
    input.advance()
  } while (char() !== '|' && graphic.test(char()) && !comment())
  if (text === '.' && (input.next < 0 || input.next === PERCENT || comment() || /\s/u.test(char())))
    input.acceptToken(terms.End)
  else if (text === ':-') input.acceptToken(terms.ruleOp)
  else if (text === '?-') input.acceptToken(terms.queryOp)
  else if (text === '-->') input.acceptToken(terms.dcgOp)
  else input.acceptToken(terms.Operator)
})
