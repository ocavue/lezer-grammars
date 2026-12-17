import { ExternalTokenizer, type Stack } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { OPEN, CLOSE, STAR, DOLLAR, LEFT_BRACE, RIGHT_BRACE } from './unicode.ts'

const keywords = new Map<string, number>([
  ['abstract', terms.Modifier],
  ['and', terms.AndKw],
  ['array', terms.ArrayKw],
  ['as', terms.AsKw],
  ['begin', terms.BeginKw],
  ['case', terms.CaseKw],
  ['cdecl', terms.Modifier],
  ['class', terms.ClassKw],
  ['const', terms.ConstKw],
  ['constructor', terms.ConstructorKw],
  ['destructor', terms.DestructorKw],
  ['div', terms.DivKw],
  ['do', terms.DoKw],
  ['downto', terms.DowntoKw],
  ['else', terms.ElseKw],
  ['end', terms.EndKw],
  ['except', terms.ExceptKw],
  ['external', terms.ExternalKw],
  ['false', terms.Boolean],
  ['file', terms.FileKw],
  ['finalization', terms.FinalizationKw],
  ['finally', terms.FinallyKw],
  ['for', terms.ForKw],
  ['forward', terms.ForwardKw],
  ['function', terms.FunctionKw],
  ['goto', terms.GotoKw],
  ['if', terms.IfKw],
  ['implementation', terms.ImplementationKw],
  ['in', terms.InKw],
  ['inherited', terms.InheritedKw],
  ['initialization', terms.InitializationKw],
  ['inline', terms.Modifier],
  ['interface', terms.InterfaceKw],
  ['is', terms.IsKw],
  ['label', terms.LabelKw],
  ['library', terms.LibraryKw],
  ['mod', terms.ModKw],
  ['nil', terms.Nil],
  ['not', terms.NotKw],
  ['object', terms.ObjectKw],
  ['of', terms.OfKw],
  ['on', terms.OnKw],
  ['or', terms.OrKw],
  ['otherwise', terms.OtherwiseKw],
  ['out', terms.OutKw],
  ['overload', terms.Modifier],
  ['override', terms.Modifier],
  ['packed', terms.PackedKw],
  ['private', terms.Visibility],
  ['procedure', terms.ProcedureKw],
  ['program', terms.ProgramKw],
  ['property', terms.PropertyKw],
  ['protected', terms.Visibility],
  ['public', terms.Visibility],
  ['published', terms.Visibility],
  ['raise', terms.RaiseKw],
  ['read', terms.Accessor],
  ['record', terms.RecordKw],
  ['reintroduce', terms.Modifier],
  ['repeat', terms.RepeatKw],
  ['resourcestring', terms.ResourcestringKw],
  ['set', terms.SetKw],
  ['shl', terms.ShlKw],
  ['shr', terms.ShrKw],
  ['static', terms.Modifier],
  ['stdcall', terms.Modifier],
  ['then', terms.ThenKw],
  ['threadvar', terms.ThreadvarKw],
  ['to', terms.ToKw],
  ['true', terms.Boolean],
  ['try', terms.TryKw],
  ['type', terms.TypeKw],
  ['unit', terms.UnitKw],
  ['until', terms.UntilKw],
  ['uses', terms.UsesKw],
  ['var', terms.VarKw],
  ['virtual', terms.Modifier],
  ['while', terms.WhileKw],
  ['with', terms.WithKw],
  ['write', terms.Accessor],
  ['xor', terms.XorKw],
])

export function specialize(value: unknown, stack: unknown): number {
  const term = keywords.get(String(value).toLowerCase())
  if (term === undefined) return -1
  if (
    term === terms.ForwardKw ||
    term === terms.ExternalKw ||
    term === terms.Accessor ||
    term === terms.Modifier ||
    term === terms.Visibility ||
    term === terms.OnKw ||
    term === terms.OtherwiseKw
  ) {
    return (stack as Stack).canShift(term) ? term : -1
  }
  return term
}

export const comments: ExternalTokenizer = new ExternalTokenizer((input) => {
  if (input.next !== LEFT_BRACE && !(input.next === OPEN && input.peek(1) === STAR)) return
  const directive = input.peek(input.next === OPEN ? 2 : 1) === DOLLAR
  const ends: number[] = []
  do {
    const ch = input.peek(0)
    if (ch === LEFT_BRACE) {
      ends.push(RIGHT_BRACE)
    } else if (ch === OPEN && input.peek(1) === STAR) {
      ends.push(CLOSE)
      input.advance()
    } else if (ch === RIGHT_BRACE && ends.at(-1) === RIGHT_BRACE) {
      ends.pop()
    } else if (ch === STAR && input.peek(1) === CLOSE && ends.at(-1) === CLOSE) {
      ends.pop()
      input.advance()
    }
    input.advance()
  } while (ends.length > 0 && input.next >= 0)
  input.acceptToken(directive ? terms.Directive : terms.Comment)
})
