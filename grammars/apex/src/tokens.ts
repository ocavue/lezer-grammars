import { ContextTracker, ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { OPEN_PAREN } from './unicode.ts'

const keywords = new Map<string, number>([
  ['runas', terms.RunAs],
  ['class', terms.Class],
  ['interface', terms.Interface],
  ['extends', terms.Extends],
  ['implements', terms.Implements],
  ['enum', terms.Enum],
  ['trigger', terms.Trigger],
  ['on', terms.On],
  ['if', terms.If],
  ['else', terms.Else],
  ['for', terms.For],
  ['while', terms.While],
  ['do', terms.Do],
  ['try', terms.Try],
  ['catch', terms.Catch],
  ['finally', terms.Finally],
  ['throw', terms.Throw],
  ['switch', terms.Switch],
  ['when', terms.When],
  ['return', terms.Return],
  ['instanceof', terms.InstanceOf],
  ['new', terms.New],
  ['null', terms.Null],
  ['select', terms.Select],
  ['find', terms.Find],
  ['public', terms.Modifier],
  ['private', terms.Modifier],
  ['global', terms.Modifier],
  ['protected', terms.Modifier],
  ['virtual', terms.Modifier],
  ['abstract', terms.Modifier],
  ['override', terms.Modifier],
  ['final', terms.Modifier],
  ['static', terms.Modifier],
  ['transient', terms.Modifier],
  ['webservice', terms.Modifier],
  ['testmethod', terms.Modifier],
  ['with', terms.Modifier],
  ['without', terms.Modifier],
  ['inherited', terms.Modifier],
  ['sharing', terms.Modifier],
  ['insert', terms.Dml],
  ['update', terms.Dml],
  ['delete', terms.Dml],
  ['undelete', terms.Dml],
  ['upsert', terms.Upsert],
  ['merge', terms.Merge],
  ['as', terms.Access],
  ['before', terms.Timing],
  ['after', terms.Timing],
  ['break', terms.Control],
  ['continue', terms.Control],
  ['true', terms.Boolean],
  ['false', terms.Boolean],
])

export function keyword(value: unknown, _stack: unknown): number {
  return keywords.get(String(value).toLowerCase()) ?? -1
}

const queryWords = new Set(
  'select find where and or not in like includes excludes limit offset order by asc desc nulls first last group having for update view reference with using scope returning fields all sidebar network data category above below at above_or_below typeof when then else end as user_mode system_mode security_enforced true false null'.split(
    ' ',
  ),
)

export function queryKeyword(value: unknown, _stack: unknown): number {
  const word = String(value).toLowerCase()
  if (word === 'from') return terms.From
  if (
    /^(?:last_n|next_n|n)_(?:days|weeks|months|(?:fiscal_)?(?:quarters|years))(?:_ago)?$/.test(word)
  )
    return terms.RelativeDate
  return queryWords.has(word) ? terms.QueryKeyword : -1
}

export const depth: ContextTracker<number> = new ContextTracker<number>({
  start: 0,
  shift: (level, term) => (term === terms.blockStart ? level + 1 : level),
  reduce: (level, term) => (term === terms.Block ? level - 1 : level),
  hash: (level) => level * 0x10000,
})

export const parentheses: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (input.next !== OPEN_PAREN || !stack.canShift(terms.attachedOpen)) return
    if (/[\w$]/.test(String.fromCharCode(input.peek(-1)))) {
      input.advance()
      input.acceptToken(terms.attachedOpen)
    }
  },
  { contextual: true },
)
