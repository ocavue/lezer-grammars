import { ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { COLON, CR, LF, SPACE, TAB, EQUALS, OPEN_BRACKET } from './unicode.ts'

const timestamp =
  /^(?:\d{4}[-/]\d\d[-/]\d\d[T ]|[A-Z][a-z]{2} +\d{1,2} |\d\d\/[A-Z][a-z]{2}\/\d{4}:)?\d\d:\d\d:\d\d(?:[.,]\d+)?(?:Z| ?[+-]\d\d:?\d\d)?\b/
const property = /^[\w.-]+(?==)/
const endpoint = /(?:^|:\/\/)(?:\d{1,3}\.){3}\d{1,3}:\d+$/
const levels =
  /^(?:TRACE|DEBUG|INFO|NOTICE|VERBOSE|WARN(?:ING)?|ERR(?:OR)?|FATAL|CRITICAL|ALERT|EMERGENCY)\b/i

export const fields: ExternalTokenizer = new ExternalTokenizer((input) => {
  const prev = input.peek(-1)
  const start = prev < 0 || prev === LF || prev === CR
  const bracket = prev === OPEN_BRACKET
  if (!start && prev !== COLON && !bracket && prev !== EQUALS && prev !== SPACE && prev !== TAB)
    return
  let prefix = ''
  for (let i = 0; i < 64; i++) {
    const ch = input.peek(i)
    if (ch < 0 || ch === LF || ch === CR) break
    prefix += String.fromCharCode(ch)
  }
  function match(pattern: RegExp, term: number) {
    const value = pattern.exec(prefix)?.[0]
    if (!value) return false
    input.acceptToken(term, value.length)
    return true
  }
  if (
    match(timestamp, terms.Timestamp) ||
    match(/^\d{4}-\d\d-\d\d\b/, terms.Timestamp) ||
    match(/^(?:\d{1,3}\.){3}\d{1,3}\b/, terms.Address) ||
    match(property, terms.Property) ||
    match(/^[\w.]+(?:Exception|Error)\b/, terms.Exception)
  )
    return
  const level =
    levels.exec(prefix)?.[0] ?? (bracket ? /^[VDIWEF](?=\])/i.exec(prefix)?.[0] : undefined)
  if (!level) return
  const upper = level.toUpperCase()
  if (!bracket && prev !== EQUALS && level !== upper && prefix[level.length] !== ':') return
  input.acceptToken(
    upper.startsWith('W') ? terms.Warning : /^[EFCA]/.test(upper) ? terms.ErrorLevel : terms.Level,
    level.length,
  )
})

export const frame: ExternalTokenizer = new ExternalTokenizer((input) => {
  if (String.fromCharCode(input.next, input.peek(1)) !== 'at') return
  const space = input.peek(2)
  if (space !== TAB && space !== SPACE) return
  let body = ''
  while (true) {
    const ch = input.peek(3 + body.length)
    if (ch < 0 || ch === LF || ch === CR) break
    body += String.fromCharCode(ch)
  }
  const end = body.trimEnd()
  const value = end.trimStart()
  if (timestamp.test(value) || property.test(value)) return
  const open = value.lastIndexOf('(')
  const location =
    open >= 0 && value.endsWith(')') ? value.slice(open + 1, -1) : value.replace(/^async +/, '')
  if (endpoint.test(location) || property.test(location)) return
  if (
    /^(?:[^\s()=./\\]*[./\\]|node:|<anonymous>)[^\s()]*:\d+$/.test(location) ||
    /\((?:Native Method|Unknown Source|native)\)$/.test(value)
  ) {
    input.acceptToken(terms.StackFrame, 3 + end.length)
  }
})
