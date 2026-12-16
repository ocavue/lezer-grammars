import type { InputStream, Stack } from '@lezer/lr'
import { ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  CARRIAGE_RETURN,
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
const TRAILER = /^[A-Z\d][A-Z\d-]*[ \t]*:/i
const TOKEN = /^[A-Z\d][A-Z\d-]*/i
const SIGNED_OFF_BY = /^Signed-off-by[ \t]*:/i
const CHERRY_PICK = '(cherry picked from commit '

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

function contentLength(input: InputStream, line: string): number {
  const end = line.length
  return end > 0 && line.charCodeAt(end - 1) === CARRIAGE_RETURN && char(input, end) === NEWLINE
    ? end - 1
    : end
}

function isBlank(line: string): boolean {
  return /^[ \t\r]*$/.test(line)
}

function isSpace(code: number): boolean {
  return code === SPACE || code === TAB
}

function isComment(line: string): boolean {
  return line.charCodeAt(0) === HASH && !SCISSORS.test(line.trimEnd())
}

function isScissors(line: string): boolean {
  return SCISSORS.test(line.trimEnd())
}

function endsInput(input: InputStream, offset: number): boolean {
  return char(input, offset) < 0
}

function isTrailerBlock(input: InputStream): boolean {
  let offset = 0
  let trailers = 0
  let others = 0
  let recognized = false
  let afterTrailer = false
  let first = true
  while (true) {
    const line = lineAt(input, offset)
    if (isBlank(line) || isScissors(line)) break
    if (isComment(line)) {
      if (first) return false
    } else if (TRAILER.test(line)) {
      trailers++
      afterTrailer = true
      if (SIGNED_OFF_BY.test(line)) recognized = true
    } else if (!isSpace(line.charCodeAt(0)) || !afterTrailer) {
      if (line.startsWith(CHERRY_PICK)) recognized = true
      others++
      afterTrailer = false
    }
    first = false
    offset += line.length
    if (endsInput(input, offset)) break
    offset++
  }
  if (trailers === 0 || (others > 0 && !(recognized && trailers * 3 >= others))) return false
  while (!endsInput(input, offset)) {
    const line = lineAt(input, offset)
    if (isScissors(line)) return true
    if (!isBlank(line) && !isComment(line)) return false
    offset += line.length
    if (endsInput(input, offset)) return true
    offset++
  }
  return true
}

function acceptLine(input: InputStream, stack: Stack, line: string, text: number): void {
  const length = contentLength(input, line)
  if (isScissors(line)) {
    if (stack.canShift(terms.Scissors)) input.acceptToken(terms.Scissors, length)
  } else if (FILE_STATUS.test(line)) {
    input.acceptToken(terms.statusMark, 2)
  } else if (line.charCodeAt(0) === HASH) {
    input.acceptToken(terms.Comment, length)
  } else if (length > 0 && stack.canShift(text)) {
    input.acceptToken(text, length)
  }
}

function acceptStatus(input: InputStream): void {
  const match = FILE_STATUS.exec(`#\t${lineAt(input, 0)}`)
  if (!match) return
  const term = match[1] ? terms.NewFile : match[2] ? terms.DeletedFile : terms.ChangedFile
  input.acceptToken(term, match[0].length - 2)
}

function acceptRest(input: InputStream, term: number): void {
  const length = contentLength(input, lineAt(input, 0))
  if (length > 0) input.acceptToken(term, length)
}

export const lineTokenizer: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    const next = input.next
    if (next < 0 || next === NEWLINE) return
    if (stack.canShift(terms.Diff)) {
      const line = lineAt(input, 0)
      if (line.charCodeAt(0) === HASH) {
        input.acceptToken(terms.Comment, contentLength(input, line))
        return
      }
      let length = line.length
      while (char(input, length) >= 0) length++
      input.acceptToken(terms.Diff, length)
      return
    }
    if (isSpace(next) && stack.canShift(terms.space)) {
      let length = 1
      while (isSpace(char(input, length))) length++
      input.acceptToken(terms.space, length)
      return
    }
    if (stack.canShift(terms.NewFile)) {
      acceptStatus(input)
      return
    }
    if (stack.canShift(terms.Path)) {
      acceptRest(input, terms.Path)
      return
    }
    if (stack.canShift(terms.Type)) {
      const line = lineAt(input, 0)
      if (line.charCodeAt(0) === HASH) {
        acceptLine(input, stack, line, terms.Text)
      } else if (CONVENTIONAL.test(line)) {
        input.acceptToken(terms.Type, TOKEN.exec(line)![0].length)
      } else {
        acceptRest(input, terms.SubjectText)
      }
      return
    }
    if (stack.canShift(terms.openParen) && next === OPEN_PAREN) {
      input.acceptToken(terms.openParen, 1)
      return
    }
    if (stack.canShift(terms.Scope)) {
      let length = 0
      while (char(input, length) >= 0 && char(input, length) !== CLOSE_PAREN) length++
      if (length > 0) input.acceptToken(terms.Scope, length)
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
      acceptRest(input, terms.SubjectText)
      return
    }
    if (stack.canShift(terms.separator) && next === COLON) {
      input.acceptToken(terms.separator, 1)
      return
    }
    if (stack.canShift(terms.TrailerValue)) {
      acceptRest(input, terms.TrailerValue)
      return
    }
    const line = lineAt(input, 0)
    if (stack.canShift(terms.blockText)) {
      if (stack.canShift(terms.Text) && !isTrailerBlock(input)) {
        acceptLine(input, stack, line, terms.Text)
      } else if (TRAILER.test(line)) {
        input.acceptToken(terms.TrailerKey, TOKEN.exec(line)![0].length)
      } else {
        acceptLine(input, stack, line, terms.blockText)
      }
      return
    }
    acceptLine(input, stack, line, terms.Text)
  },
  { contextual: true },
)

function paragraphEnd(input: InputStream, start: number): number {
  let offset = start
  while (true) {
    const line = lineAt(input, offset)
    if (!isBlank(line)) return offset
    const end = offset + line.length
    if (endsInput(input, end)) return end
    offset = end + 1
  }
}

function hasTextAhead(input: InputStream, start: number): boolean {
  let offset = start
  while (true) {
    const line = lineAt(input, offset)
    if (isBlank(line) || isScissors(line)) return false
    if (!isComment(line)) return true
    offset += line.length
    if (endsInput(input, offset)) return false
    offset++
  }
}

export const breakTokenizer: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    const skip = input.next === CARRIAGE_RETURN && char(input, 1) === NEWLINE ? 1 : 0
    if (char(input, skip) !== NEWLINE) return
    const start = skip + 1
    if (stack.canShift(terms.verboseBreak)) {
      input.acceptToken(terms.verboseBreak, start)
      return
    }
    const end = paragraphEnd(input, start)
    if (end > start && stack.canShift(terms.paraBreak)) {
      input.acceptToken(terms.paraBreak, end)
      return
    }
    const line = lineAt(input, start)
    if (stack.canShift(terms.continuationBreak) && isSpace(line.charCodeAt(0)) && !isBlank(line)) {
      input.acceptToken(terms.continuationBreak, start)
    } else if (
      stack.canShift(terms.trailerBreak) &&
      !isBlank(line) &&
      !isScissors(line) &&
      (!isComment(line) || hasTextAhead(input, start))
    ) {
      input.acceptToken(terms.trailerBreak, start)
    } else {
      input.acceptToken(terms.newline, start)
    }
  },
  { contextual: true },
)
