import { ExternalTokenizer, type InputStream } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { LF, CR, SPACE, TAB, PERCENT, AT, QUOTE, EQUALS, HASH, PAREN_OPEN } from './unicode.ts'

const opcodes = new Map<string, number>()
for (const name of ['tail', 'musttail', 'notail']) opcodes.set(name, terms.TailKind)
for (const name of [
  'ret',
  'br',
  'switch',
  'indirectbr',
  'invoke',
  'callbr',
  'resume',
  'unreachable',
  'catchswitch',
  'catchret',
  'cleanupret',
])
  opcodes.set(name, terms.ControlOpcode)
for (const name of [
  'fneg',
  'add',
  'sub',
  'mul',
  'udiv',
  'sdiv',
  'urem',
  'srem',
  'fadd',
  'fsub',
  'fmul',
  'fdiv',
  'frem',
  'shl',
  'lshr',
  'ashr',
  'and',
  'or',
  'xor',
  'extractelement',
  'insertelement',
  'shufflevector',
  'extractvalue',
  'insertvalue',
  'alloca',
  'load',
  'store',
  'fence',
  'cmpxchg',
  'atomicrmw',
  'getelementptr',
  'trunc',
  'zext',
  'sext',
  'fptrunc',
  'fpext',
  'fptoui',
  'fptosi',
  'uitofp',
  'sitofp',
  'ptrtoint',
  'inttoptr',
  'bitcast',
  'addrspacecast',
  'icmp',
  'fcmp',
  'phi',
  'select',
  'freeze',
  'call',
  'va_arg',
  'landingpad',
  'catchpad',
  'cleanuppad',
])
  opcodes.set(name, terms.Opcode)

export function specializeOpcode(value: unknown, _stack: unknown): number {
  return typeof value === 'string' ? (opcodes.get(value) ?? -1) : -1
}

function startsStatement(input: InputStream): boolean {
  let offset = 0
  while (input.peek(offset) === SPACE || input.peek(offset) === TAB) offset++
  const prefix = input.peek(offset)
  if (prefix === HASH) return !/\d/.test(String.fromCharCode(input.peek(offset + 1)))
  if (prefix !== PERCENT && prefix !== AT) {
    function readWord(): string {
      let word = ''
      while (/[a-z_]/.test(String.fromCharCode(input.peek(offset)))) {
        word += String.fromCharCode(input.peek(offset++))
      }
      while (input.peek(offset) === SPACE || input.peek(offset) === TAB) offset++
      return word
    }
    if (!opcodes.has(readWord())) return false
    while (input.peek(offset) !== PAREN_OPEN) {
      if (!/^(?:inbounds|inrange|nusw|nuw|nsw|exact|disjoint|nneg)$/.test(readWord())) return true
    }
    return false
  }
  offset++
  if (input.peek(offset) === QUOTE) {
    offset++
    while (input.peek(offset) !== QUOTE) {
      const code = input.peek(offset)
      if (code < 0 || code === LF || code === CR) return false
      offset++
    }
    offset++
  } else {
    while (/[\w.$-]/.test(String.fromCharCode(input.peek(offset)))) offset++
  }
  while (input.peek(offset) === SPACE || input.peek(offset) === TAB) offset++
  return input.peek(offset) === EQUALS
}

export const lineBreak: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (input.next !== LF && input.next !== CR) return
    if (!stack.canShift(terms.continuation)) return
    if (input.next === CR && input.peek(1) === LF) input.advance()
    input.advance()
    if (!startsStatement(input)) input.acceptToken(terms.continuation)
  },
  { contextual: true },
)
