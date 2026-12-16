import type { InputStream, Stack } from '@lezer/lr'
import { ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  CLOSE_PAREN,
  COLON,
  EXCLAMATION,
  HASH,
  NEWLINE,
  OPEN_PAREN,
  SPACE,
  TAB,
} from './unicode.ts'

const SCISSORS = /^# -+ >8 -+$/
const FILE_STATUS =
  /^#\t(?:(new file)|(deleted)|modified|renamed|copied|typechange|both modified|both added|both deleted|added by us|added by them|deleted by us|deleted by them):/
const CONVENTIONAL = /^[A-Z][\w-]*(?:\([^()\r\n]+\))?!?:(?=[ \t\r]|$)/i
const TRAILER = /^[A-Z\d][A-Z\d-]*:(?=[ \t\r]|$)/i

function char(input: InputStream, offset: number): number {
  return input.peek(offset)
}

function lineAt(input: InputStream, offset: number): string {
  let text = ''
  for (let i = offset; ; i++) {
    const next = char(input, i)
    if (next < 0 || next === NEWLINE) return text
    text += String.fromCharCode(next)
  }
}

function isBlank(line: string): boolean {
  return /^[ \t\r]*$/.test(line)
}

function isComment(line: string): boolean {
  return line.charCodeAt(0) === HASH && !SCISSORS.test(line)
}

function isIndented(line: string): boolean {
  const first = line.charCodeAt(0)
  return first === SPACE || first === TAB
}

function endsInput(input: InputStream, offset: number): boolean {
  return char(input, offset) < 0
}

function isTrailerBlock(input: InputStream): boolean {
  let offset = 0
  let afterTrailer = false
  let first = true
  while (true) {
    const line = lineAt(input, offset)
    if (isBlank(line) || SCISSORS.test(line)) break
    if (TRAILER.test(line)) afterTrailer = true
    else if (first) return false
    else if (isIndented(line)) {
      if (!afterTrailer) return false
    } else if (isComment(line)) afterTrailer = false
    else return false
    first = false
    offset += line.length
    if (endsInput(input, offset)) return true
    offset++
  }
  while (true) {
    const line = lineAt(input, offset)
    if (SCISSORS.test(line)) return true
    if (!isBlank(line) && !isComment(line)) return false
    offset += line.length
    if (endsInput(input, offset)) return true
    offset++
  }
}

function acceptLine(input: InputStream, stack: Stack, line: string): void {
  if (SCISSORS.test(line)) {
    if (stack.canShift(terms.Scissors)) input.acceptToken(terms.Scissors, line.length)
  } else if (FILE_STATUS.test(line)) {
    input.acceptToken(terms.statusMark, 2)
  } else if (line.charCodeAt(0) === HASH) {
    input.acceptToken(terms.Comment, line.length)
  } else if (line.length > 0 && stack.canShift(terms.Text)) {
    input.acceptToken(terms.Text, line.length)
  }
}

function acceptStatus(input: InputStream): void {
  const match = FILE_STATUS.exec(`#\t${lineAt(input, 0)}`)
  if (!match) return
  const term = match[1] ? terms.NewFile : match[2] ? terms.DeletedFile : terms.ChangedFile
  input.acceptToken(term, match[0].length - 2)
}

export const lineTokenizer: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    const next = input.next
    if (next < 0 || next === NEWLINE) return
    if (stack.canShift(terms.Diff)) {
      const line = lineAt(input, 0)
      if (line.charCodeAt(0) === HASH) {
        input.acceptToken(terms.Comment, line.length)
        return
      }
      let length = line.length
      while (char(input, length) >= 0) length++
      input.acceptToken(terms.Diff, length)
      return
    }
    if (stack.canShift(terms.NewFile)) {
      acceptStatus(input)
      return
    }
    if (stack.canShift(terms.Path)) {
      input.acceptToken(terms.Path, lineAt(input, 0).length)
      return
    }
    if (stack.canShift(terms.Type)) {
      const line = lineAt(input, 0)
      if (line.charCodeAt(0) === HASH) {
        acceptLine(input, stack, line)
        return
      }
      const prefix = CONVENTIONAL.exec(line)
      if (prefix) {
        input.acceptToken(terms.Type, /^[\w-]+/.exec(line)![0].length)
      } else {
        input.acceptToken(terms.SubjectText, line.length)
      }
      return
    }
    if (stack.canShift(terms.openParen) && next === OPEN_PAREN) {
      input.acceptToken(terms.openParen, 1)
      return
    }
    if (stack.canShift(terms.Scope)) {
      let length = 0
      while (char(input, length) !== CLOSE_PAREN) length++
      input.acceptToken(terms.Scope, length)
      return
    }
    if (stack.canShift(terms.closeParen) && next === CLOSE_PAREN) {
      input.acceptToken(terms.closeParen, 1)
      return
    }
    if (stack.canShift(terms.Breaking) && next === EXCLAMATION) {
      input.acceptToken(terms.Breaking, 1)
      return
    }
    if (stack.canShift(terms.colon) && next === COLON) {
      input.acceptToken(terms.colon, 1)
      return
    }
    if (stack.canShift(terms.SubjectText)) {
      input.acceptToken(terms.SubjectText, lineAt(input, 0).length)
      return
    }
    if (stack.canShift(terms.separator) && next === COLON) {
      input.acceptToken(terms.separator, 1)
      return
    }
    if (stack.canShift(terms.TrailerValue)) {
      const length = lineAt(input, 0).length
      if (length > 0) input.acceptToken(terms.TrailerValue, length)
      return
    }
    const line = lineAt(input, 0)
    if (
      stack.canShift(terms.TrailerKey) &&
      TRAILER.test(line) &&
      (!stack.canShift(terms.Text) || isTrailerBlock(input))
    ) {
      input.acceptToken(terms.TrailerKey, line.indexOf(':'))
      return
    }
    acceptLine(input, stack, line)
  },
  { contextual: true },
)

function hasTrailerAhead(input: InputStream, start: number): boolean {
  let offset = start
  while (true) {
    const line = lineAt(input, offset)
    if (TRAILER.test(line)) return true
    if (!isComment(line)) return false
    offset += line.length
    if (endsInput(input, offset)) return false
    offset++
  }
}

function paragraphEnd(input: InputStream): number {
  let offset = 1
  while (true) {
    const line = lineAt(input, offset)
    if (!isBlank(line)) return offset
    const end = offset + line.length
    if (char(input, end) < 0) return end
    offset = end + 1
  }
}

export const breakTokenizer: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (input.next !== NEWLINE) return
    if (stack.canShift(terms.verboseBreak)) {
      input.acceptToken(terms.verboseBreak, 1)
      return
    }
    const end = paragraphEnd(input)
    if (end > 1 && stack.canShift(terms.paraBreak)) {
      input.acceptToken(terms.paraBreak, end)
      return
    }
    const line = lineAt(input, 1)
    if (stack.canShift(terms.continuationBreak) && isIndented(line)) {
      input.acceptToken(terms.continuationBreak, 1)
    } else if (stack.canShift(terms.trailerBreak) && hasTrailerAhead(input, 1)) {
      input.acceptToken(terms.trailerBreak, 1)
    } else {
      input.acceptToken(terms.newline, 1)
    }
  },
  { contextual: true },
)
