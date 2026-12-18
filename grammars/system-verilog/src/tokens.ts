import { ExternalTokenizer, type InputStream, type Stack } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  BACKSLASH,
  BACKTICK,
  CARRIAGE_RETURN,
  COLON,
  DOLLAR,
  EQUALS,
  GREATER_THAN,
  LESS_THAN,
  LOWER_A,
  LOWER_Z,
  NEWLINE,
  NINE,
  PAREN_CLOSE,
  PAREN_OPEN,
  QUOTE,
  SLASH,
  SPACE,
  STAR,
  TAB,
  UNDERSCORE,
  UPPER_A,
  UPPER_Z,
  ZERO,
} from './unicode.ts'

const words = new Map<string, number>()

function register(term: number, list: string): void {
  for (const word of list.split(' ')) words.set(word, term)
}

register(
  terms.Keyword,
  'accept_on alias always always_comb always_ff always_latch and assign before bind bins binsof ' +
    'buf bufif0 bufif1 cell cmos const constraint context coverpoint cross deassign default ' +
    'defparam design dist edge enum eventually expect extends final first_match force forkjoin ' +
    'genvar global highz0 highz1 iff ifnone ignore_bins illegal_bins implements implies incdir ' +
    'include initial inout input inside instance intersect large let liblist library local ' +
    'localparam matches medium modport nand negedge nettype new nexttime nmos nor ' +
    'noshowcancelled not notif0 notif1 or output packed parameter pmos posedge protected pull0 ' +
    'pull1 pulldown pullup pulsestyle_ondetect pulsestyle_onevent randc rcmos ref ' +
    'reject_on release rnmos rpmos rtran rtranif0 rtranif1 s_always s_eventually s_nexttime ' +
    's_until s_until_with scalared showcancelled signed small soft solve specparam strong ' +
    'strong0 strong1 struct sync_accept_on sync_reject_on tagged throughout timeprecision ' +
    'timeunit tran tranif0 tranif1 type union until until_with untyped unsigned use var ' +
    'vectored wait_order weak weak0 weak1 wildcard within xnor xor',
)
register(
  terms.ControlKeyword,
  'if else foreach while do repeat forever return break continue unique unique0 priority',
)
register(
  terms.PrimitiveType,
  'bit logic reg byte shortint int longint integer time real shortreal realtime string chandle ' +
    'event void wire tri tri0 tri1 triand trior trireg wand wor uwire supply0 supply1 interconnect',
)
register(terms.Null, 'null')
register(terms.Self, 'this super')
register(terms.lifetimeKw, 'automatic static')
register(terms.randKw, 'rand')
register(terms.forKw, 'for')
register(terms.virtualKw, 'virtual')
register(terms.withKw, 'with')
register(terms.waitKw, 'wait')
register(terms.disableKw, 'disable')
register(terms.assertionKw, 'assert assume cover restrict')
register(terms.externKw, 'extern')
register(terms.pureKw, 'pure')
register(terms.typedefKw, 'typedef')
register(terms.importKw, 'import')
register(terms.exportKw, 'export')
register(terms.endmoduleKw, 'endmodule')
register(terms.endinterfaceKw, 'endinterface')
register(terms.endprogramKw, 'endprogram')
register(terms.endpackageKw, 'endpackage')
register(terms.endclassKw, 'endclass')
register(terms.endcheckerKw, 'endchecker')
register(terms.endconfigKw, 'endconfig')
register(terms.endprimitiveKw, 'endprimitive')
register(terms.endgroupKw, 'endgroup')
register(terms.endpropertyKw, 'endproperty')
register(terms.endsequenceKw, 'endsequence')
register(terms.endfunctionKw, 'endfunction')
register(terms.endtaskKw, 'endtask')
register(terms.endclockingKw, 'endclocking')
register(terms.endKw, 'end')
register(terms.joinKw, 'join')
register(terms.joinAnyKw, 'join_any')
register(terms.joinNoneKw, 'join_none')
register(terms.endcaseKw, 'endcase')
register(terms.endgenerateKw, 'endgenerate')
register(terms.endspecifyKw, 'endspecify')
register(terms.endtableKw, 'endtable')

const openers = new Map<string, number>([
  ['module', terms.moduleKw],
  ['macromodule', terms.macromoduleKw],
  ['interface', terms.interfaceKw],
  ['program', terms.programKw],
  ['package', terms.packageKw],
  ['class', terms.classKw],
  ['checker', terms.checkerKw],
  ['config', terms.configKw],
  ['primitive', terms.primitiveKw],
  ['covergroup', terms.covergroupKw],
  ['property', terms.propertyKw],
  ['sequence', terms.sequenceKw],
  ['function', terms.functionKw],
  ['task', terms.taskKw],
  ['clocking', terms.clockingKw],
  ['begin', terms.beginKw],
  ['fork', terms.forkKw],
  ['case', terms.caseKw],
  ['casex', terms.casexKw],
  ['casez', terms.casezKw],
  ['randcase', terms.randcaseKw],
  ['generate', terms.generateKw],
  ['specify', terms.specifyKw],
  ['table', terms.tableKw],
  ['randsequence', terms.randsequenceKw],
])

const plainOpeners = new Map<string, number>([
  ['interface', terms.plainInterface],
  ['fork', terms.plainFork],
  ['function', terms.plainFunction],
  ['property', terms.plainProperty],
  ['sequence', terms.plainSequence],
])

export function specialize(value: unknown, stack: unknown): number {
  const word = String(value)
  const opener = openers.get(word)
  const parser = stack as Stack
  if (opener === undefined) {
    if (word === 'join' && parser.canShift(terms.plainJoin)) return terms.plainJoin
    return words.get(word) ?? -1
  }
  const plain = plainOpeners.get(word)
  if (plain !== undefined && parser.canShift(plain)) return plain
  if (parser.canShift(terms.plainKeyword)) return terms.plainKeyword
  return opener
}

const bareDirectives = new Set([
  'else',
  'endif',
  'resetall',
  'celldefine',
  'endcelldefine',
  'nounconnected_drive',
  'end_keywords',
  'undefineall',
  'protect',
  'endprotect',
  'protected',
  'endprotected',
])
const nameDirectives = new Set(['ifdef', 'ifndef', 'elsif', 'undef'])
const lineDirectives = new Set([
  'timescale',
  'default_nettype',
  'unconnected_drive',
  'line',
  'pragma',
  'begin_keywords',
  'default_decay_time',
  'default_trireg_strength',
  'delay_mode_distributed',
  'delay_mode_path',
  'delay_mode_unit',
  'delay_mode_zero',
  'uselib',
])

const ATTRIBUTE_MAX_CHARS = 4096
const DEFINE = '`define'

function peek(input: InputStream, offset: number): number {
  return input.peek(offset)
}

function isWordChar(code: number): boolean {
  return (
    (code >= LOWER_A && code <= LOWER_Z) ||
    (code >= UPPER_A && code <= UPPER_Z) ||
    (code >= ZERO && code <= NINE) ||
    code === UNDERSCORE ||
    code === DOLLAR
  )
}

function isLineEnd(code: number): boolean {
  return code === NEWLINE || code === CARRIAGE_RETURN || code < 0
}

function readWord(input: InputStream, start: number): string {
  let word = ''
  for (let offset = start; isWordChar(peek(input, offset)); offset++) {
    word += String.fromCharCode(peek(input, offset))
  }
  return word
}

function skipBlanks(input: InputStream, start: number): number {
  let offset = start
  while (peek(input, offset) === SPACE || peek(input, offset) === TAB) offset++
  return offset
}

function readLineRest(input: InputStream, start: number): number {
  let offset = start
  while (true) {
    const code = peek(input, offset)
    if (isLineEnd(code)) return offset
    if (code === SLASH && (peek(input, offset + 1) === SLASH || peek(input, offset + 1) === STAR)) {
      return offset
    }
    offset++
  }
}

function readDirective(input: InputStream, word: string): number {
  const afterWord = 1 + word.length
  if (bareDirectives.has(word)) return afterWord
  if (lineDirectives.has(word)) return readLineRest(input, afterWord)
  const start = skipBlanks(input, afterWord)
  if (nameDirectives.has(word)) {
    if (peek(input, start) === PAREN_OPEN) {
      let depth = 0
      for (let offset = start; ; offset++) {
        const code = peek(input, offset)
        if (isLineEnd(code)) return offset
        if (code === PAREN_OPEN) depth++
        if (code === PAREN_CLOSE && --depth === 0) return offset + 1
      }
    }
    let end = start
    while (isWordChar(peek(input, end))) end++
    return end
  }
  const close =
    peek(input, start) === QUOTE ? QUOTE : peek(input, start) === LESS_THAN ? GREATER_THAN : -1
  if (close < 0) return afterWord
  for (let offset = start + 1; ; offset++) {
    const code = peek(input, offset)
    if (isLineEnd(code)) return offset
    if (code === close) return offset + 1
  }
}

function readMacroString(input: InputStream): number {
  for (let offset = 2; ; offset++) {
    const code = peek(input, offset)
    if (isLineEnd(code)) return offset
    if (code === BACKSLASH && peek(input, offset + 1) === NEWLINE) {
      offset++
    } else if (code === BACKSLASH && peek(input, offset + 1) === CARRIAGE_RETURN) {
      offset += peek(input, offset + 2) === NEWLINE ? 2 : 1
    } else if (code === BACKTICK && peek(input, offset + 1) === QUOTE) {
      return offset + 2
    } else if (
      code === BACKTICK &&
      peek(input, offset + 1) === BACKSLASH &&
      peek(input, offset + 2) === BACKTICK
    ) {
      offset += 3
    } else if (code === BACKSLASH && !isLineEnd(peek(input, offset + 1))) {
      offset++
    }
  }
}

function readBacktick(input: InputStream): void {
  const next = peek(input, 1)
  if (next === QUOTE) {
    input.acceptToken(terms.MacroString, readMacroString(input))
    return
  }
  if (next === BACKTICK) {
    input.acceptToken(terms.MacroPaste, 2)
    return
  }
  if (next === BACKSLASH && peek(input, 2) === BACKTICK && peek(input, 3) === QUOTE) {
    input.acceptToken(terms.MacroQuote, 4)
    return
  }
  const word = readWord(input, 1)
  if (!word) return
  if (word === 'define') {
    input.acceptToken(terms.defineKw, 1 + word.length)
    return
  }
  if (
    bareDirectives.has(word) ||
    nameDirectives.has(word) ||
    lineDirectives.has(word) ||
    word === 'include'
  ) {
    input.acceptToken(terms.Directive, readDirective(input, word))
    return
  }
  input.acceptToken(terms.MacroRef, 1 + word.length)
}

function followsDefine(input: InputStream): boolean {
  let offset = -1
  while (peek(input, offset) === SPACE || peek(input, offset) === TAB) offset--
  for (let i = DEFINE.length - 1; i >= 0; i--, offset--) {
    if (peek(input, offset) !== DEFINE.charCodeAt(i)) return false
  }
  return true
}

function readLineComment(input: InputStream, stack: Stack): void {
  let end = 2
  while (!isLineEnd(peek(input, end))) end++
  if (stack.canShift(terms.defineEnd)) {
    let last = end - 1
    while (last > 1 && (peek(input, last) === SPACE || peek(input, last) === TAB)) last--
    if (last > 1 && peek(input, last) === BACKSLASH) end = last
  }
  input.acceptToken(terms.LineComment, end)
}

function readAttribute(input: InputStream): boolean {
  let blank = true
  for (let offset = 2; offset < ATTRIBUTE_MAX_CHARS; offset++) {
    const code = peek(input, offset)
    if (code < 0) return false
    if (code === STAR && peek(input, offset + 1) === PAREN_CLOSE) {
      if (blank) return false
      input.acceptToken(terms.Attribute, offset + 2)
      return true
    }
    if (code !== SPACE && code !== TAB && code !== NEWLINE && code !== CARRIAGE_RETURN)
      blank = false
  }
  return false
}

export const directives: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    const next = input.next
    if (next === BACKTICK) {
      readBacktick(input)
      return
    }
    if (next === PAREN_OPEN) {
      if (peek(input, 1) === STAR && peek(input, 2) !== PAREN_CLOSE && readAttribute(input)) return
      if (isWordChar(peek(input, -1)) && stack.canShift(terms.parametersOpen)) {
        input.acceptToken(terms.parametersOpen, 1)
      }
      return
    }
    if (next === SLASH) {
      if (peek(input, 1) === SLASH) readLineComment(input, stack)
      return
    }
    if (
      isWordChar(next) &&
      next !== DOLLAR &&
      followsDefine(input) &&
      stack.canShift(terms.MacroName)
    ) {
      let end = 0
      while (isWordChar(peek(input, end))) end++
      input.acceptToken(terms.MacroName, end)
      return
    }
    if (next === COLON) {
      const after = peek(input, 1)
      if (after !== COLON && after !== EQUALS && stack.canShift(terms.labelColon)) {
        input.acceptToken(terms.labelColon, 1)
      }
      return
    }
    if (next === SPACE || next === TAB || isLineEnd(next)) {
      const end = skipBlanks(input, 0)
      if (isLineEnd(peek(input, end)) && stack.canShift(terms.defineEnd)) {
        input.acceptToken(terms.defineEnd, end)
      }
    }
  },
  { contextual: true },
)
