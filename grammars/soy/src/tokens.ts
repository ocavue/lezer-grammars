import { ExternalTokenizer, type InputStream } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  OPEN,
  GREATER,
  PIPE,
  CLOSE,
  SLASH,
  STAR,
  SPACE,
  START_LITERAL,
  END_LITERAL,
} from './unicode.ts'

function matches(input: InputStream, offset: number, text: string): boolean {
  for (let i = 0; i < text.length; i++) {
    if (input.peek(offset + i) !== text.charCodeAt(i)) return false
  }
  return true
}

export const content: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (stack.canShift(terms.LiteralText)) {
      if (!matches(input, -START_LITERAL.length, START_LITERAL)) return
      let size = 0
      while (input.next >= 0) {
        if (input.next === OPEN && matches(input, 0, END_LITERAL)) break
        input.advance()
        size++
      }
      if (size) input.acceptToken(terms.LiteralText)
      return
    }
    if (!stack.canShift(terms.Text)) return
    let size = 0
    while (input.next >= 0 && input.next !== OPEN && input.next !== CLOSE) {
      if (
        input.next === SLASH &&
        (input.peek(1) === STAR || (input.peek(1) === SLASH && input.peek(-1) <= SPACE))
      )
        break
      input.advance()
      size++
    }
    if (size) input.acceptToken(terms.Text)
  },
  { contextual: true },
)

const commands = new Map<string, number>([
  ['namespace', terms.startNamespace],
  ['modname', terms.startModname],
  ['delpackage', terms.startDelpackage],
  ['alias', terms.startAlias],
  ['type', terms.startType],
  ['const', terms.startConst],
  ['export', terms.startExport],
  ['template', terms.startTemplate],
  ['/template}', terms.endTemplate],
  ['deltemplate', terms.startDeltemplate],
  ['/deltemplate}', terms.endDeltemplate],
  ['element', terms.startElement],
  ['/element}', terms.endElement],
  ['literal}', terms.startLiteral],
  ['/literal}', terms.endLiteral],
  ['sp}', terms.startSp],
  ['nil}', terms.startNil],
  ['lb}', terms.startLb],
  ['rb}', terms.startRb],
  ['nbsp}', terms.startNbsp],
  ['\\n}', terms.startEscape_n],
  ['\\r}', terms.startEscape_r],
  ['\\t}', terms.startEscape_t],
  ['@param', terms.startDecl_param],
  ['@inject', terms.startDecl_inject],
  ['@state', terms.startDecl_state],
  ['@attribute', terms.startDecl_attribute],
  ['print', terms.startPrint],
  ['if', terms.startIf],
  ['/if}', terms.endIf],
  ['elseif', terms.startElseif],
  ['else}', terms.startElse],
  ['switch', terms.startSwitch],
  ['/switch}', terms.endSwitch],
  ['case', terms.startCase],
  ['default}', terms.startDefault],
  ['for', terms.startFor],
  ['/for}', terms.endFor],
  ['foreach', terms.startForeach],
  ['/foreach}', terms.endForeach],
  ['ifempty}', terms.startIfempty],
  ['let', terms.startLet],
  ['/let}', terms.endLet],
  ['call', terms.startCall],
  ['/call}', terms.endCall],
  ['delcall', terms.startDelcall],
  ['/delcall}', terms.endDelcall],
  ['param', terms.startParam],
  ['/param}', terms.endParam],
  ['msg', terms.startMsg],
  ['/msg}', terms.endMsg],
  ['fallbackmsg', terms.startFallbackmsg],
  ['plural', terms.startPlural],
  ['/plural}', terms.endPlural],
  ['select', terms.startSelect],
  ['/select}', terms.endSelect],
  ['log}', terms.startLog],
  ['/log}', terms.endLog],
  ['velog', terms.startVelog],
  ['/velog}', terms.endVelog],
  ['debugger}', terms.startDebugger],
])

const longestCommand = Math.max(...Array.from(commands.keys(), (key) => key.length))

export const command: ExternalTokenizer = new ExternalTokenizer((input) => {
  if (input.next !== OPEN) return
  let key = ''
  for (let i = 1; i <= longestCommand + 1; i++) {
    const c = input.peek(i)
    if (c === CLOSE) {
      const term = commands.get(key + '}')
      if (term !== undefined) {
        input.advance(i + 1)
        input.acceptToken(term)
        return
      }
    }
    if (c <= SPACE || c === CLOSE || String.fromCharCode(c) === '?') {
      const term = commands.get(key)
      if (term !== undefined) {
        input.advance(i)
        input.acceptToken(term)
      }
      return
    }
    key += String.fromCharCode(c)
  }
})

export const pipe: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (input.next !== PIPE || input.peek(1) === PIPE) return
    if (stack.canShift(terms.unionPipe)) {
      input.advance()
      input.acceptToken(terms.unionPipe)
    } else if (
      stack.canShift(terms.directivePipe) &&
      /[a-z_]/i.test(String.fromCharCode(input.peek(1)))
    ) {
      input.advance()
      input.acceptToken(terms.directivePipe)
    }
  },
  { contextual: true },
)

export const rightShiftToken: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (input.next === GREATER && input.peek(1) === GREATER && stack.canShift(terms.rightShift)) {
      input.advance(2)
      input.acceptToken(terms.rightShift)
    }
  },
  { contextual: true },
)
