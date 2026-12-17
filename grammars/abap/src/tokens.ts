import { ContextTracker, ExternalTokenizer, type InputStream, type Stack } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  PERCENT,
  QUOTE,
  PERIOD,
  DASH,
  AMP,
  STAR,
  LF,
  CR,
  EQUAL,
  GREATER,
  PAREN,
} from './unicode.ts'

const blocks = new Map([
  ['IF', terms.IfKey],
  ['ELSEIF', terms.ElseifKey],
  ['ELSE', terms.ElseKey],
  ['ENDIF', terms.EndifKey],
  ['LOOP', terms.LoopKey],
  ['ENDLOOP', terms.EndloopKey],
  ['WHILE', terms.WhileKey],
  ['ENDWHILE', terms.EndwhileKey],
  ['DO', terms.DoKey],
  ['ENDDO', terms.EnddoKey],
  ['TRY', terms.TryKey],
  ['CATCH', terms.CatchKey],
  ['CLEANUP', terms.CleanupKey],
  ['ENDTRY', terms.EndtryKey],
  ['CASE', terms.CaseKey],
  ['WHEN', terms.WhenKey],
  ['ENDCASE', terms.EndcaseKey],
  ['METHOD', terms.MethodKey],
  ['ENDMETHOD', terms.EndmethodKey],
  ['FORM', terms.FormKey],
  ['ENDFORM', terms.EndformKey],
])
const declarations = new Set(
  'DATA TYPES FIELD-SYMBOLS CONSTANTS STATICS CLASS-DATA PARAMETERS SELECT-OPTIONS RANGES METHODS CLASS-METHODS'.split(
    ' ',
  ),
)
const commands = new Set(
  'REPORT PROGRAM INCLUDE CLASS ENDCLASS INTERFACE ENDINTERFACE PUBLIC PRIVATE PROTECTED WRITE CLEAR FREE READ APPEND INSERT DELETE MODIFY SORT SELECT ENDSELECT UPDATE RETURN EXIT CONTINUE CHECK ASSERT CALL CREATE RAISE MESSAGE ASSIGN UNASSIGN MOVE PERFORM FUNCTION ENDFUNCTION START-OF-SELECTION INITIALIZATION IMPORT EXPORT FIND REPLACE CONCATENATE SPLIT ADD SUBTRACT DESCRIBE COLLECT SET GET AUTHORITY-CHECK'.split(
    ' ',
  ),
)
const additions = new Set(
  'TYPE LIKE TABLE OF REF TO STANDARD SORTED HASHED WITH UNIQUE NON-UNIQUE KEY EMPTY LENGTH DECIMALS VALUE NEW CONV CORRESPONDING CAST COND SWITCH REDUCE FILTER FOR LET IN BASE WHERE FROM INTO ASSIGNING AT FIELD-SYMBOL DATA TRANSPORTING NO FIELDS TIMES OTHERS IS INITIAL BOUND ASSIGNED NOT AND OR EQUIV EQ NE LT LE GT GE CP NP CO CN CA NA CS NS BETWEEN DIV MOD DATABASE PROCEDURE FUNCTION LANGUAGE SQLSCRIPT OPTIONS READ-ONLY USING DEFINITION IMPLEMENTATION FINAL PUBLIC SECTION PRIVATE PROTECTED IMPORTING EXPORTING CHANGING RETURNING RAISING EXCEPTIONS OPTIONAL DEFAULT SINGLE AS BY GROUP ORDER ASCENDING DESCENDING WIDTH ALPHA OUT'.split(
    ' ',
  ),
)

export function nextCode(input: InputStream): number {
  let i = 0
  while (true) {
    while (/\s/.test(String.fromCharCode(input.peek(i)))) i++
    const c = input.peek(i)
    if (c !== QUOTE && !(c === STAR && [LF, CR].includes(input.peek(i - 1)))) return i
    while (input.peek(i) >= 0 && ![LF, CR].includes(input.peek(i))) i++
  }
}

function followedBy(input: InputStream, word: string): boolean {
  const offset = nextCode(input)
  for (let i = 0; i < word.length; i++) {
    if (String.fromCharCode(input.peek(offset + i)).toUpperCase() !== word[i]) return false
  }
  return !/[\w-]/.test(String.fromCharCode(input.peek(offset + word.length)))
}

function isAssignment(input: InputStream): boolean {
  const i = nextCode(input)
  const next = input.peek(i)
  return (
    (next === EQUAL && input.peek(i + 1) !== GREATER) ||
    ('+-*/?'.includes(String.fromCharCode(next)) && input.peek(i + 1) === EQUAL) ||
    (next === AMP && input.peek(i + 1) === AMP && input.peek(i + 2) === EQUAL)
  )
}

export const words: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (input.next === PERIOD && stack.canShift(terms.missingValue)) {
      input.acceptToken(terms.missingValue)
      return
    }
    if (input.next === STAR && [-1, LF, CR].includes(input.peek(-1))) {
      while (input.next >= 0 && ![LF, CR].includes(input.next)) input.advance()
      input.acceptToken(terms.StarComment)
      return
    }
    const component = stack.canShift(terms.ComponentName)
    if (component && input.next === PERCENT) input.advance()
    if (!/[a-z_]/i.test(String.fromCharCode(input.next))) return
    let name = ''
    while (
      /\w/.test(String.fromCharCode(input.next)) ||
      (input.next === DASH && /\w/.test(String.fromCharCode(input.peek(1))))
    ) {
      name += String.fromCharCode(input.next)
      input.advance()
    }
    name = name.toUpperCase()
    if (component) {
      input.acceptToken(isAssignment(input) ? terms.ComponentTarget : terms.ComponentName)
    } else if (stack.canShift(terms.Definition)) {
      input.acceptToken(
        (name === 'BEGIN' || name === 'END') && followedBy(input, 'OF')
          ? terms.StructureKey
          : terms.Definition,
      )
    } else if (name === 'BY' && stack.canShift(terms.DatabaseBy) && followedBy(input, 'DATABASE')) {
      input.acceptToken(terms.DatabaseBy)
    } else if ((input.next === DASH || input.next === EQUAL) && input.peek(1) === GREATER) {
      input.acceptToken(terms.VariableName)
    } else if (!stack.canShift(terms.Keyword)) {
      if (input.next === PAREN) {
        input.acceptToken(name === 'DATA' || name === 'FINAL' ? terms.Inline : terms.VariableName)
        return
      }
      if (isAssignment(input)) {
        input.acceptToken(terms.Target)
        return
      }
      const block = blocks.get(name)
      if (block !== undefined) input.acceptToken(block)
      else if (declarations.has(name)) input.acceptToken(terms.Declare)
      else if (commands.has(name)) input.acceptToken(terms.CommandName)
      else input.acceptToken(terms.VariableName)
    } else {
      input.acceptToken(
        (name !== 'DATA' || input.next === PAREN) && additions.has(name)
          ? terms.Keyword
          : terms.VariableName,
      )
    }
  },
  { contextual: true },
)

function trackPosition(
  position: number,
  _token: unknown,
  stack: Stack,
  input: InputStream,
): number {
  if (position !== input.pos || stack.pos <= position) return -1
  return stack.pos
}

export const recovery: ContextTracker<number> = new ContextTracker<number>({
  start: 0,
  shift: trackPosition,
  reuse: trackPosition,
  hash: (position) => (position < 0 ? 1 : 0) * 0x10000,
})
