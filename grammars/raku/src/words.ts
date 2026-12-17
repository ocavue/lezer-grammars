import * as terms from './parser.gen.terms.ts'

function table(entries: readonly (readonly [number, string])[]): Map<string, number> {
  const words = new Map<string, number>()
  for (const [term, list] of entries) {
    for (const word of list.split(' ')) words.set(word, term)
  }
  return words
}

export const keywords: Map<string, number> = table([
  [terms.declareKeyword, 'my our has HAS state constant anon augment supersede unit also let temp'],
  [terms.typeKeyword, 'enum subset'],
  [terms.packageKeyword, 'class role module package grammar knowhow'],
  [terms.routineKeyword, 'sub method submethod macro multi proto only'],
  [terms.regexKeyword, 'token rule regex'],
  [terms.useKeyword, 'use no need import require'],
  [
    terms.blockKeyword,
    'do try gather start react supply sink eager lazy hyper race once quietly ' +
      'BEGIN CHECK INIT END ENTER LEAVE KEEP UNDO FIRST NEXT LAST PRE POST CATCH CONTROL QUIT CLOSE COMPOSE DOC',
  ],
  [terms.ifKeyword, 'if unless with without'],
  [terms.elseKeyword, 'else elsif orwith'],
  [terms.loopKeyword, 'for while until loop repeat whenever'],
  [terms.givenKeyword, 'given'],
  [terms.whenKeyword, 'when default'],
  [terms.traitKeyword, 'trusts hides'],
])

export const functions: Map<string, number> = table([
  [
    terms.callKeyword,
    'return return-rw last next redo proceed succeed take take-rw emit done leave',
  ],
  [terms.OperatorKeyword, 'not so'],
  [
    terms.callName,
    'say print put note printf sprintf die warn fail exit push append unshift prepend pop shift splice ' +
      'map grep first sort reverse rotate join split comb uniq squish repeated min max minmax sum ' +
      'any all one none abs sqrt floor ceiling round truncate sign exp log chars chr ord chrs ords uc lc tc tclc fc ' +
      'elems end keys values kv pairs antipairs pick roll zip cross flat list slip item hash cache reduce produce ' +
      'defined undefine deepmap duckmap nodemap classify categorize index rindex substr substr-rw trim trim-leading trim-trailing ' +
      'chomp chop words lines indent samecase samemark make open close slurp spurt unlink mkdir rmdir dir copy move rename chmod ' +
      'prompt get getc read write run shell sleep sleep-till sleep-timer await cas EVAL EVALFILE bail-out lock unlock bless ' +
      'callwith nextwith callsame samewith throws-like ok nok is isnt is-deeply is-approx isa-ok does-ok can-ok cmp-ok like unlike ' +
      'plan skip todo flunk pass subtest diag use-ok dies-ok lives-ok eval-dies-ok eval-lives-ok is_run skip-rest is-eqv is-run ' +
      'atomic-fetch signal head tail succ pred set bag mix',
  ],
  [terms.termName, 'now time rand nextsame callframe done-testing lastcall nextcallee wantarray'],
])

export const constants: Map<string, number> = table([
  [terms.Boolean, 'True False'],
  [terms.Null, 'Nil'],
  [terms.Self, 'self'],
  [terms.Constant, 'Inf NaN pi e tau i π τ 𝑒'],
  [
    terms.TypeName,
    'int int8 int16 int32 int64 uint uint8 uint16 uint32 uint64 num num32 num64 complex64 complex128 ' +
      'str byte bool void size_t ssize_t long longlong ulong ulonglong atomicint',
  ],
])

export const modifiers: Map<string, number> = table([
  [terms.ControlKeyword, 'if unless while until for given when with without'],
  [terms.elseKeyword, 'else elsif orwith'],
])

export const traits: Map<string, number> = table([
  [terms.traitKeyword, 'is does will hides trusts'],
  [terms.Keyword, 'of returns handles'],
  [terms.whereKeyword, 'where'],
])
