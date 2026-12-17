import { ContextTracker, ExternalTokenizer, type Stack } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  ZERO,
  NINE,
  COMMA,
  COLON,
  SPACE,
  CLOSE,
  MINUS,
  OPEN,
  PLUS,
  QUOTE,
  STAR,
} from './unicode.ts'

export const comments: ExternalTokenizer = new ExternalTokenizer((input) => {
  if (input.next !== OPEN || input.peek(1) !== STAR) return
  input.advance(2)
  let depth = 1
  let quoted = false
  while (depth > 0 && input.peek(0) >= 0) {
    const ch = input.peek(0)
    input.advance()
    if (ch === QUOTE) quoted = !quoted
    if (quoted) continue
    if (ch === OPEN && input.peek(0) === STAR) {
      depth++
      input.advance()
    } else if (ch === STAR && input.peek(0) === CLOSE) {
      depth--
      input.advance()
    }
  }
  input.acceptToken(terms.Comment)
})

export const markers: ExternalTokenizer = new ExternalTokenizer((input) => {
  const ch = input.next
  if (ch >= ZERO && ch <= NINE) {
    let next = ch
    while ((next >= ZERO && next <= NINE) || next === COMMA || next === MINUS || next === SPACE) {
      next = input.advance()
    }
    if (next === COLON) {
      input.advance()
      input.acceptToken(terms.GoalSelector)
    }
    return
  }
  if (ch !== STAR && ch !== PLUS && ch !== MINUS) return
  do input.advance()
  while (input.next === ch)
  input.acceptToken(terms.Bullet)
})

const words = new Map<string, number>()
function register(term: number, names: string): void {
  for (const name of names.split(/\s+/)) words.set(name, term)
}
register(
  terms.DeclarationKeyword,
  'Definition Lemma Theorem Corollary Proposition Fact Remark Example Fixpoint CoFixpoint Inductive CoInductive Variant Record Structure Class Axiom Parameter Variable Hypothesis Conjecture Ltac Section',
)
register(terms.Match, 'match')
register(terms.Reduction, 'cbv cbn lazy')
const flags = new Set(['beta', 'delta', 'match', 'fix', 'cofix', 'iota', 'zeta'])
register(terms.In, 'in')
register(terms.EndMatch, 'end')
register(terms.Modifier, 'Local Global Polymorphic Monomorphic Program')
register(terms.Sort, 'Prop Set Type SProp')
register(
  terms.Keyword,
  `as at cofix else fix for forall fun if let return then where with struct using by
Proof Qed Defined Abort Admitted Goal Save Next Obligation From Require Import Export Include Module End Context Variables Parameters Hypotheses Axioms
Arguments Implicit Generalizable Universe Universes Constraint Instance Existing Canonical Coercion
Notation Infix Reserved Scope Open Close Delimit Bind Declare Hint Resolve Rewrite Unset Check Print About Locate Search Compute Eval Fail Time Redirect Load Opaque Transparent`,
)
register(
  terms.Tactic,
  `intro intros apply eapply exact eexact refine assumption reflexivity symmetry transitivity congruence discriminate injection inversion induction destruct case elim split constructor left right exists unfold fold simpl change replace rewrite erewrite repeat try now do first solve auto eauto trivial easy lia ring subst clear revert generalize pose assert specialize remember enough cut exfalso contradiction idtac fail admit abstract progress intuition tauto inversion_clear f_equal`,
)

export function specialize(value: unknown, stack: unknown): number {
  if (typeof value !== 'string') return -1
  if (value === 'Set' && (stack as Stack).canShift(terms.SetCommand)) return terms.SetCommand
  if (flags.has(value) && (stack as Stack).canShift(terms.ReductionFlag)) return terms.ReductionFlag
  const term = words.get(value)
  if (term === undefined) return -1
  if (term !== terms.Match && term !== terms.EndMatch && !(stack as Stack).canShift(term)) return -1
  return term
}

export const nesting: ContextTracker<number> = new ContextTracker<number>({
  start: 0,
  shift(depth, term) {
    if (
      term === terms.openParen ||
      term === terms.openBrace ||
      term === terms.openBracket ||
      term === terms.openProjection ||
      term === terms.openIndex
    )
      return depth + 1
    return depth
  },
  reduce(depth, term) {
    if (
      term === terms.Parens ||
      term === terms.Braces ||
      term === terms.Brackets ||
      term === terms.Projection ||
      term === terms.ProofBlock
    )
      return depth - 1
    return depth
  },
  hash: (depth) => depth,
})
