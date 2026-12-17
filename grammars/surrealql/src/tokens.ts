import { ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { COLON, DIGIT_0, DIGIT_9, DOT, EQUALS, MINUS } from './unicode.ts'

const words = new Map<string, number>([
  ['SELECT', terms.Select],
  ['LET', terms.Let],
  ['RELATE', terms.Relate],
  ['DEFINE', terms.Define],
  ['FUNCTION', terms.FunctionKeyword],
  ['RETURN', terms.Return],
  ['TRUE', terms.Bool],
  ['FALSE', terms.Bool],
  ['NULL', terms.Null],
  ['NONE', terms.Null],
])

for (const word of `
  ACCESS AFTER ALL ALTER ANALYZE AND AS ASC ASSERT AT AUTHENTICATE BEFORE BEGIN BREAK BY
  CANCEL CHANGEFEED CHANGES COLLATE COMMENT COMMIT CONTENT CONTINUE CREATE DATABASE DB
  DEFAULT DELETE DESC DIFF DISTINCT DROP DUPLICATE ELSE END EVENT EXPLAIN
  FETCH FIELD FIELDS FLEXIBLE FOR FROM FULL GROUP IF IGNORE IN INDEX INFO
  INSERT INTO IS KILL LIMIT LIVE MERGE NAMESPACE NO NOT NS NUMERIC OMIT ON ONLY OR
  ORDER OUT OVERWRITE PARALLEL PARAM PATCH PERMISSIONS READONLY REBUILD REFERENCE
  RELATION REMOVE REPLACE SCHEMAFULL SCHEMALESS SET SHOW SINCE SLEEP SPLIT START
  TABLE TABLES TEMPFILES THEN THROW TIMEOUT TRANSACTION TYPE UNIQUE UNSET UPDATE
  UPSERT USE VALUE VALUES VERSION WHEN WHERE WITH
  CONTAINS CONTAINSALL CONTAINSANY CONTAINSNONE CONTAINSNOT INSIDE NOTINSIDE
  ALLINSIDE ANYINSIDE NONEINSIDE INTERSECTS OUTSIDE
`
  .trim()
  .split(/\s+/))
  words.set(word, terms.Keyword)

for (const word of 'ANY ARRAY BOOL BYTES DATETIME DECIMAL DURATION FLOAT GEOMETRY INT NUMBER OBJECT OPTION RECORD STRING UUID'.split(
  ' ',
)) {
  words.set(word, terms.TypeName)
}

export function specialize(value: unknown, _stack: unknown): number {
  return words.get(String(value).toUpperCase()) ?? -1
}

export const property: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (input.next === COLON && input.peek(1) !== COLON && stack.canShift(terms.PropertyColon)) {
      input.advance()
      input.acceptToken(terms.PropertyColon)
    }
  },
  { contextual: true },
)

export const rangeKey: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    const previous = input.peek(-1)
    if (previous !== DOT && previous !== EQUALS) return
    if (input.next === MINUS) {
      const digit = input.peek(1)
      if (digit < DIGIT_0 || digit > DIGIT_9) return
    } else if (!/[\w`⟨{[]/u.test(String.fromCharCode(input.next))) {
      return
    }
    if (stack.canShift(terms.joinedKey)) {
      input.acceptToken(terms.joinedKey)
    }
  },
  { contextual: true },
)
