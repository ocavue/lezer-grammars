import { ExternalTokenizer, type InputStream, type Stack } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { COLON, CLOSE_BRACKET, CR, LF, SLASH, STAR } from './unicode.ts'

const words = new Map<string, number>()
function define(term: number, names: string) {
  for (const name of names.split(' ')) words.set(name, term)
}
define(
  terms.TypeName,
  'void char short int long float double signed unsigned bool wchar_t char8_t char16_t char32_t _Bool BOOL id Class SEL IMP instancetype size_t NSInteger NSUInteger CGFloat',
)
define(
  terms.Keyword,
  'auto break case const continue default do else enum extern for goto if inline register restrict return sizeof static struct switch typedef union volatile while _Atomic _Alignas _Alignof _Generic _Static_assert alignas alignof asm catch class constexpr consteval constinit const_cast decltype delete dynamic_cast explicit export friend mutable namespace new noexcept operator private protected public reinterpret_cast requires static_assert static_cast template this thread_local throw try typename using virtual override final concept co_await co_return co_yield __attribute__ __block __weak __strong __unsafe_unretained __autoreleasing __bridge __bridge_retained __bridge_transfer __kindof _Nullable _Nonnull _Null_unspecified nullable nonnull nonatomic atomic weak strong copy assign readonly readwrite retain getter setter in out inout bycopy byref oneway typeof __typeof__',
)
define(
  terms.Builtin,
  'NSLog NSLogv NSStringFromClass NSStringFromSelector NSClassFromString NSSelectorFromString',
)
define(terms.Boolean, 'YES NO true false')
define(terms.Null, 'nil Nil NULL nullptr')
define(terms.Self, 'self super')

export function classify(value: unknown, stack: unknown): number {
  const term =
    words.get(value as string) ??
    (/^[A-Z][a-zA-Z0-9]*[a-z]/.test(value as string) ? terms.TypeName : undefined)
  return term && (stack as Stack).canShift(term) ? term : -1
}

function delimiterOffset(input: InputStream, offset: number): number {
  while (true) {
    while (/\s/.test(String.fromCharCode(input.peek(offset)))) offset++
    if (input.peek(offset) !== SLASH) return offset
    const kind = input.peek(offset + 1)
    if (kind === SLASH) {
      offset += 2
      while (input.peek(offset) >= 0 && input.peek(offset) !== LF && input.peek(offset) !== CR)
        offset++
    } else if (kind === STAR) {
      offset += 2
      while (input.peek(offset) >= 0) {
        if (input.peek(offset) === STAR && input.peek(offset + 1) === SLASH) {
          offset += 2
          break
        }
        offset++
      }
    } else return offset
  }
}

export const selectors: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (!/[a-z_$]/i.test(String.fromCharCode(input.next))) return
    const unary = stack.canShift(terms.UnarySelector)
    const label = stack.canShift(terms.ArgumentLabel)
    if (!unary && !label) return
    let end = 1
    while (/[\w$]/.test(String.fromCharCode(input.peek(end)))) end++
    const next = delimiterOffset(input, end)
    if (label && input.peek(next) === COLON && input.peek(next + 1) !== COLON)
      input.acceptToken(terms.ArgumentLabel, end)
    else if (unary && input.peek(next) === CLOSE_BRACKET)
      input.acceptToken(terms.UnarySelector, end)
  },
  { contextual: true },
)
