import { ContextTracker, ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { DOT, ZERO, NINE, SLASH, DASH, BANG, LEFT_ANGLE, R, HASH, QUOTE } from './unicode.ts'

const words = new Map<string, number>()
function add(term: number, names: string) {
  for (const name of names.split(' ')) words.set(name, term)
}
add(terms.DeclarationKeyword, 'def theorem abbrev opaque axiom inductive coinductive structure')
add(
  terms.CommandKeyword,
  'module prelude open export variable universe universes set_option attribute mutual initialize builtin_initialize private protected noncomputable unsafe partial public meta scoped local include omit',
)
add(
  terms.Keyword,
  'fun forall exists let rec in have show from suffices if then else match with nomatch do return for while repeat try catch finally throw unless mut break continue where deriving extends termination_by decreasing_by calc at as of into generalizing using sorry admit',
)
add(
  terms.Tactic,
  'intro intros exact apply refine assumption constructor cases induction simp simp_all simpa dsimp rw rfl decide trivial contradiction subst revert unfold change specialize obtain rcases rename_i split first all_goals next case omega grind aesop norm_num ring linarith',
)
add(terms.TypeName, 'Type Sort Prop Nat Int Bool Float String Char List Array Option Unit IO')
add(terms.Boolean, 'true false')
add(terms.ClassKeyword, 'class')
add(terms.ImportKeyword, 'import')
add(terms.NamespaceKeyword, 'namespace')
add(terms.SectionKeyword, 'section')
add(terms.EndKeyword, 'end')
add(terms.InstanceKeyword, 'instance')
add(terms.ExampleKeyword, 'example')
add(
  terms.SyntaxKeyword,
  'syntax macro macro_rules elab elab_rules notation infix infixl infixr prefix postfix declare_syntax_cat',
)
add(terms.By, 'by')

export function specialize(value: unknown, _stack: unknown): number {
  return typeof value === 'string' ? (words.get(value) ?? -1) : -1
}

export const literals: ExternalTokenizer = new ExternalTokenizer((input) => {
  if (input.next === DOT) {
    const next = input.peek(1)
    if (next >= ZERO && next <= NINE) {
      input.advance()
      input.acceptToken(terms.projectionDot)
    }
  } else if (input.next === SLASH && input.peek(1) === DASH) {
    const doc = input.peek(2) === DASH || input.peek(2) === BANG
    input.advance(2)
    let depth = 1
    while (input.peek(0) >= 0 && depth > 0) {
      const ch = input.peek(0)
      input.advance()
      if (ch === SLASH && input.peek(0) === DASH) {
        depth++
        input.advance()
      } else if (ch === DASH && input.peek(0) === SLASH) {
        depth--
        input.advance()
      }
    }
    input.acceptToken(doc ? terms.DocComment : terms.BlockComment)
  } else if (input.next === R) {
    let hashes = 0
    while (input.peek(hashes + 1) === HASH) hashes++
    if (input.peek(hashes + 1) !== QUOTE) return
    input.advance(hashes + 2)
    while (input.peek(0) >= 0) {
      const ch = input.peek(0)
      input.advance()
      if (ch !== QUOTE) continue
      let count = 0
      while (count < hashes && input.peek(0) === HASH) {
        input.advance()
        count++
      }
      if (count === hashes) break
    }
    input.acceptToken(terms.RawString)
  }
})

const openers = new Set([
  '(',
  '[',
  '{',
  LEFT_ANGLE,
  '#[',
  '@[',
  '`(',
  'InterpolationStart',
  'StringStart',
])
const groups = new Set<number>([
  terms.Parenthesized,
  terms.Brackets,
  terms.Braces,
  terms.Tuple,
  terms.Array,
  terms.Attribute,
  terms.SyntaxQuotation,
  terms.Interpolation,
  terms.InterpolatedString,
])

interface Context {
  hash: number
  parent?: Context
}

export const nesting: ContextTracker<Context> = new ContextTracker<Context>({
  start: { hash: 0 },
  shift(context, term, stack) {
    if (!openers.has(stack.parser.nodeSet.types[term]?.name ?? '')) return context
    return { hash: Math.imul(context.hash, 127) + term, parent: context }
  },
  reduce(context, term) {
    return groups.has(term) ? (context.parent ?? context) : context
  },
  hash: (context) => context.hash * 0x10000,
})
