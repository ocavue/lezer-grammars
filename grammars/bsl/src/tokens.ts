import { ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { TAB, LF, CR, SPACE, SLASH, PIPE } from './unicode.ts'

const keywords = new Map<string, number>([
  ['procedure', terms.Procedure],
  ['процедура', terms.Procedure],
  ['endprocedure', terms.EndProcedure],
  ['конецпроцедуры', terms.EndProcedure],
  ['function', terms.Function],
  ['функция', terms.Function],
  ['endfunction', terms.EndFunction],
  ['конецфункции', terms.EndFunction],
  ['async', terms.Async],
  ['асинх', terms.Async],
  ['await', terms.Await],
  ['ждать', terms.Await],
  ['export', terms.Export],
  ['экспорт', terms.Export],
  ['val', terms.Val],
  ['знач', terms.Val],
  ['var', terms.Var],
  ['перем', terms.Var],
  ['if', terms.If],
  ['если', terms.If],
  ['then', terms.Then],
  ['тогда', terms.Then],
  ['elsif', terms.ElsIf],
  ['иначеесли', terms.ElsIf],
  ['else', terms.Else],
  ['иначе', terms.Else],
  ['endif', terms.EndIf],
  ['конецесли', terms.EndIf],
  ['for', terms.For],
  ['для', terms.For],
  ['each', terms.Each],
  ['каждого', terms.Each],
  ['in', terms.In],
  ['из', terms.In],
  ['to', terms.To],
  ['по', terms.To],
  ['do', terms.Do],
  ['цикл', terms.Do],
  ['enddo', terms.EndDo],
  ['конеццикла', terms.EndDo],
  ['while', terms.While],
  ['пока', terms.While],
  ['try', terms.Try],
  ['попытка', terms.Try],
  ['except', terms.Except],
  ['исключение', terms.Except],
  ['endtry', terms.EndTry],
  ['конецпопытки', terms.EndTry],
  ['return', terms.Return],
  ['возврат', terms.Return],
  ['raise', terms.Raise],
  ['вызватьисключение', terms.Raise],
  ['goto', terms.Goto],
  ['перейти', terms.Goto],
  ['break', terms.Break],
  ['прервать', terms.Break],
  ['continue', terms.Continue],
  ['продолжить', terms.Continue],
  ['addhandler', terms.AddHandler],
  ['добавитьобработчик', terms.AddHandler],
  ['removehandler', terms.RemoveHandler],
  ['удалитьобработчик', terms.RemoveHandler],
  ['new', terms.New],
  ['новый', terms.New],
  ['not', terms.Not],
  ['не', terms.Not],
  ['and', terms.And],
  ['и', terms.And],
  ['or', terms.Or],
  ['или', terms.Or],
  ['undefined', terms.Undefined],
  ['неопределено', terms.Undefined],
  ['null', terms.Null],
  ['true', terms.Boolean],
  ['истина', terms.Boolean],
  ['false', terms.Boolean],
  ['ложь', terms.Boolean],
])

export function specialize(value: unknown, _stack: unknown): number {
  return keywords.get(String(value).toLowerCase()) ?? -1
}

export const stringBreak: ExternalTokenizer = new ExternalTokenizer((input) => {
  if (input.next === CR) input.advance()
  if (input.next !== LF) return
  let next = input.advance()
  while (next === SPACE || next === TAB) next = input.advance()
  if (next === PIPE || (next === SLASH && input.peek(1) === SLASH)) {
    input.acceptToken(terms.lineBreak)
  }
})
