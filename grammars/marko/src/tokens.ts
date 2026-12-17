import { ExternalTokenizer, type InputStream } from '@lezer/lr'

import * as t from './parser.gen.terms.ts'
import { BACKTICK, LF, CR, SPACE, TAB } from './unicode.ts'

const voidTags = new Set(
  'let const return id log area base br col embed hr img input link meta param source track wbr'.split(
    ' ',
  ),
)

function char(i: InputStream, n = 0): string {
  const c = i.peek(n)
  return c < 0 ? '' : String.fromCharCode(c)
}

function starts(i: InputStream, s: string): boolean {
  for (let n = 0; n < s.length; n++) if (i.peek(n) !== s.charCodeAt(n)) return false
  return true
}

function newline(c: number) {
  return c === LF || c === CR
}

function space(c: number) {
  return c === SPACE || c === TAB
}

function skip(i: InputStream) {
  while (space(i.next)) i.advance()
}

function until(i: InputStream, end: string, include = true) {
  while (i.next >= 0) {
    if (starts(i, end)) {
      if (include) i.advance(end.length)
      break
    }
    i.advance()
  }
}

function placeholder(i: InputStream) {
  return starts(i, '${') ? 2 : starts(i, '$!{') ? 3 : 0
}

function word(i: InputStream, offset = 0) {
  let s = ''
  while (/[\w:-]/.test(char(i, offset))) s += char(i, offset++)
  return s
}

export const textarea: ExternalTokenizer = new ExternalTokenizer((i) => {
  const start = i.pos
  while (i.next >= 0) {
    if (starts(i, '</textarea>') || starts(i, '</>') || placeholder(i)) break
    if (char(i) === '\\' && (char(i, 1) === '$' || char(i, 1) === '\\')) i.advance()
    i.advance()
  }
  if (i.pos > start) i.acceptToken(t.TextareaText)
})

export const content: ExternalTokenizer = new ExternalTokenizer(
  (i, stack) => {
    const start = i.pos
    const length = placeholder(i)
    if (length) return i.acceptToken(t.StartPlaceholder, length)
    if (starts(i, '</')) return i.acceptToken(t.StartClose, 2)
    if (space(i.next) && stack.canShift(t.WithKeyword)) {
      let n = 1
      while (space(i.peek(n))) n++
      if (word(i, n) === 'with') return i.acceptToken(t.WithKeyword, n + 4)
    }
    if (!stack.canShift(t.Text)) return
    if (starts(i, '<!--')) {
      i.advance(4)
      until(i, '-->')
      return i.acceptToken(t.Comment)
    }
    if (starts(i, '<!') || starts(i, '<?')) {
      until(i, '>')
      return i.acceptToken(t.DoctypeDecl)
    }

    if (char(i) === '<' && /[\w@.$#:-]/.test(char(i, 1))) {
      const name = word(i, 1)
      return i.acceptToken(
        voidTags.has(name)
          ? t.StartVoid
          : name === 'script'
            ? t.StartScript
            : name === 'style'
              ? t.StartStyle
              : name === 'textarea'
                ? t.StartTextarea
                : t.StartTag,
        1,
      )
    }
    if (char(i) === '&') {
      let n = 1
      while (/[\w#]/.test(char(i, n))) n++
      if (n > 1 && char(i, n) === ';') return i.acceptToken(t.EntityReference, n + 1)
    }
    if (starts(i, '--') && stack.canShift(t.TextStart)) {
      while (char(i) === '-') i.advance()
      return i.acceptToken(t.TextStart)
    }
    let previous = -1
    while (space(i.peek(previous))) previous--
    if (i.peek(previous) < 0 || newline(i.peek(previous))) {
      if (space(i.next)) {
        skip(i)
        return i.acceptToken(t.Text)
      }
      if (char(i) === '$' && space(i.peek(1))) {
        i.advance()
        return i.acceptToken(t.Dollar)
      }
      if (stack.canShift(t.ConciseName)) {
        if (starts(i, '//')) {
          until(i, '\n', false)
          return i.acceptToken(t.LineComment)
        }
        if (starts(i, '/*')) {
          i.advance(2)
          until(i, '*/')
          return i.acceptToken(t.BlockComment)
        }

        const name = word(i)
        if (name === 'import' || name === 'export' || name === 'class') {
          scan(i, name === 'import' ? 'import' : 'line')
          return i.acceptToken(t.Declaration)
        }
        if (name === 'static' || (name === 'style' && /\s|\{/.test(char(i, 5)))) {
          i.advance(name.length)
          return i.acceptToken(name === 'style' ? t.StyleKeyword : t.StaticKeyword)
        }
        if (name) {
          i.advance(name.length)
          return i.acceptToken(t.ConciseName)
        }
      }
    }
    while (i.next >= 0) {
      if (i.pos > start && /[<$&]/.test(char(i))) break
      if (char(i) === '\\' && char(i, 1) === '$') i.advance()
      const end = newline(i.next)
      i.advance()
      if (end) break
    }
    if (i.pos > start) i.acceptToken(t.Text)
  },
  { contextual: true },
)

function scan(
  i: InputStream,
  mode: 'import' | 'line' | 'group' | 'value' | 'binding' | 'params' | 'expression',
) {
  const ends: string[] = []
  const start = i.pos
  while (i.next >= 0) {
    const c = char(i)
    if (ends.length === 0) {
      if (c === '}' || (mode === 'params' && c === '|')) break
      if ((mode === 'line' || mode === 'import') && newline(i.next)) break
      if (mode === 'import' && space(i.next) && word(i, 1) === 'with') break
      if (mode === 'value' || mode === 'binding') {
        if (mode === 'value') {
          if (c === ';' || (starts(i, '--') && space(i.peek(-1)))) break

          if (i.pos === start && /^(?:new|typeof|void|await|function|class|async)$/.test(word(i))) {
            i.advance(word(i).length)
            skip(i)
            continue
          }
          if (starts(i, '=>')) {
            i.advance(2)
            skip(i)
            continue
          }
          if (space(i.next)) {
            let n = 1
            while (space(i.peek(n))) n++
            if (
              (char(i, -1) === ')' && char(i, n) === '{') ||
              /[+*?&|=!:<>%-]/.test(char(i, -1)) ||
              (/[+*?&|=!:<%-]/.test(char(i, n)) &&
                !(char(i, n) === '-' && char(i, n + 1) === '-')) ||
              (char(i, n) === '/' && space(i.peek(n + 1)))
            ) {
              i.advance(n)
              continue
            }
          }
        }
        if (/[\s,>]/.test(c) || starts(i, '/>') || (mode === 'binding' && /[=|]/.test(c))) break
      }
    }
    if (c === '"' || c === "'" || c === BACKTICK || (c === '}' && ends.at(-1) === BACKTICK)) {
      const quote = c === '}' ? ends.pop() : c
      i.advance()
      while (i.next >= 0) {
        const next = char(i)
        if (newline(i.next) && quote !== BACKTICK) break
        if (quote === BACKTICK && starts(i, '${')) {
          ends.push(BACKTICK)
          i.advance(2)
          break
        }
        i.advance()
        if (next === quote) break
        if (next === '\\' && i.next >= 0) i.advance()
      }
    } else if (starts(i, '/*')) {
      i.advance(2)
      until(i, '*/')
    } else if (starts(i, '//')) {
      until(i, '\n', false)
    } else {
      if (c === '(' || c === '{' || c === '[') ends.push(c === '(' ? ')' : c === '{' ? '}' : ']')
      else if (c === ends.at(-1)) ends.pop()
      i.advance()
    }
    if (mode === 'group' && ends.length === 0 && i.pos > start) break
  }
}

function embedded(term: number, mode: Parameters<typeof scan>[1]): ExternalTokenizer {
  return new ExternalTokenizer((i) => {
    if (term !== t.Parameters) skip(i)
    const start = i.pos
    scan(i, mode)
    if (i.pos > start) i.acceptToken(term)
  })
}

export const expression: ExternalTokenizer = embedded(t.Expression, 'expression')
export const script: ExternalTokenizer = embedded(t.Script, 'line')
export const value: ExternalTokenizer = embedded(t.Value, 'value')
export const binding: ExternalTokenizer = embedded(t.Binding, 'binding')
export const parameters: ExternalTokenizer = embedded(t.Parameters, 'params')

export const raw: ExternalTokenizer = new ExternalTokenizer(
  (i, stack) => {
    const start = i.pos
    const term = stack.canShift(t.Styles)
      ? t.Styles
      : stack.canShift(t.ScriptText)
        ? t.ScriptText
        : t.StyleText
    if (term === t.StyleText) scan(i, 'expression')
    else {
      const close = term === t.Styles ? '</style' : '</script'
      while (i.next >= 0 && !starts(i, close) && !starts(i, '</>')) i.advance()
    }
    if (i.pos > start) i.acceptToken(term)
  },
  { contextual: true },
)

export const header: ExternalTokenizer = new ExternalTokenizer(
  (i, stack) => {
    const c = char(i)
    if ((i.next < 0 || newline(i.next) || starts(i, '--')) && stack.canShift(t.lineEnd))
      return i.acceptToken(t.lineEnd)
    if (!c) return
    if (c === '>') return i.acceptToken(t.EndTag, 1)
    if (starts(i, '/>')) return i.acceptToken(t.SelfClose, 2)
    if (c === '/') return i.acceptToken(t.Slash, 1)
    if (c === '|') return i.acceptToken(t.Pipe, 1)
    if (starts(i, '...')) return i.acceptToken(t.Spread, 3)
    if (c === '=' || starts(i, ':='))
      return i.acceptToken(stack.canShift(t.Assign) ? t.Assign : t.DirectAssign, c === '=' ? 1 : 2)
    if (c === '(' || c === '{') {
      const start = i.pos
      scan(i, 'group')
      if (c === '{') return i.acceptToken(t.MethodBody)
      let offset = 0
      while (space(i.peek(offset))) offset++
      return i.acceptToken(
        i.pos - start === 2 || char(i, offset) === '{' ? t.MethodParameters : t.Arguments,
      )
    }
    if (c === '<') {
      until(i, '>')
      return i.acceptToken(t.TypeArguments)
    }
    if (/[\s,]/.test(c)) {
      i.advance()
      skip(i)
      return i.acceptToken(t.separator)
    }
    const tag = stack.canShift(t.TagName)
    const suffix =
      char(i, -1) === '}' && c !== '.' && c !== '#' && stack.canShift(t.ShorthandSuffix)
    const short = suffix || c === '.' || c === '#'
    i.advance()
    while (
      i.next >= 0 &&
      !/[\s,=|/(){}<>]/.test(char(i)) &&
      !starts(i, ':=') &&
      (!short || !placeholder(i)) &&
      (!(short || tag) || !/[.#]/.test(char(i)))
    )
      i.advance()
    i.acceptToken(
      tag ? t.TagName : suffix ? t.ShorthandSuffix : short ? t.Shorthand : t.AttributeName,
    )
  },
  { contextual: true },
)
