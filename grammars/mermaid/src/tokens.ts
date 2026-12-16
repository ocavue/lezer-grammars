import type { Stack } from '@lezer/lr'
import { ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { PERCENT, HASH, SEMICOLON, COLON, NEWLINE, RETURN, SPACE, TAB } from './unicode.ts'

const keywords = new Map<string, number>()
function add(term: number, words: string) {
  for (const word of words.split(' ')) keywords.set(word, term)
}
add(terms.flow, 'graph flowchart flowchart-elk')
add(terms.sequence, 'sequencediagram')
add(terms.classes, 'classdiagram classdiagram-v2')
add(terms.states, 'statediagram statediagram-v2')
add(terms.er, 'erdiagram')
add(terms.gantt, 'gantt')
add(terms.subgraph, 'subgraph')
add(terms.endKey, 'end')
add(terms.create, 'create')
add(terms.participant, 'participant actor')
add(terms.alias, 'as')
add(terms.control, 'loop opt alt par critical break rect box')
add(terms.branch, 'else and option')
add(terms.note, 'note')
add(terms.classKey, 'class')
add(terms.namespace, 'namespace')
add(terms.state, 'state')
add(terms.section, 'section')
add(
  terms.directive,
  'direction style classdef linkstyle click callback link links activate deactivate destroy autonumber title acctitle accdescr dateformat axisformat tickinterval excludes includes todaymarker weekday weekend topaxis inclusiveenddates',
)

export const keywordsTokenizer: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    let word = ''
    while (word.length < 32 && /[a-z0-9-]/i.test(String.fromCharCode(input.next))) {
      word += String.fromCharCode(input.next)
      input.advance()
    }
    if (
      !word ||
      !/^[a-z]/i.test(word) ||
      (input.next >= 0 && !/[\s;:]/.test(String.fromCharCode(input.next)))
    )
      return
    const key = word.toLowerCase()
    const term = keywords.get(key)
    if (term !== undefined && stack.canShift(term)) input.acceptToken(term)
    else if ((key === 'class' || key === 'note') && stack.canShift(terms.directive))
      input.acceptToken(terms.directive)
    else if (stack.canShift(terms.other)) input.acceptToken(terms.other)
  },
  { contextual: true },
)

export const labels: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    const task = stack.canShift(terms.TaskName)
    if (!task && !stack.canShift(terms.Text)) return
    if (input.next === PERCENT && input.peek(1) === PERCENT) return
    if (input.next === SPACE || input.next === TAB) return
    let entity = false
    const start = input.pos
    let end = start
    while (input.next >= 0 && input.next !== NEWLINE && input.next !== RETURN) {
      const ch: number = input.next
      if ((task && ch === COLON) || (ch === SEMICOLON && !entity)) break
      entity = ch === HASH || (entity && /[a-z0-9]/i.test(String.fromCharCode(ch)))
      input.advance()
      if (ch !== SPACE && ch !== TAB) end = input.pos
    }
    if (end > start) input.acceptToken(task ? terms.TaskName : terms.Text, end - input.pos)
  },
  { contextual: true },
)

export function specializeContent(value: unknown, stack: unknown): number {
  return typeof value === 'string' &&
    /^end[ \t]+note[ \t]*$/i.test(value) &&
    (stack as Stack).canShift(terms.NoteEnd)
    ? terms.NoteEnd
    : -1
}
