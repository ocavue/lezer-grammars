import { ContextTracker, ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { BOM, ESCAPE } from './unicode.ts'

const keyPattern = /^[^:\s"']+(?:[ \t]+&[ \t]+[^:\s"']+)?(?:[ \t]+up)?::/i
const assignment = /^[\w#@\u{80}-\u{FEFE}]+[ \t]*:=/u
const keywords = new Set(
  'if else loop for in while until break continue return throw try catch finally switch case default class extends static global local and or not is contains between new unset super'.split(
    ' ',
  ),
)
const commands = new Set(
  'msgbox send sendinput sleep run runwait gosub goto setbatchlines setworkingdir settitlematchmode stringupper stringlower stringreplace fileappend fileread tooltip settimer hotkey gui guicontrol inputbox winactivate winwait click mousemove exitapp'.split(
    ' ',
  ),
)

export const blockDepth: ContextTracker<number> = new ContextTracker<number>({
  start: 0,
  shift(depth, term) {
    return term === terms.blockStart ? depth + 1 : depth
  },
  reduce(depth, term) {
    return term === terms.Block ? depth - 1 : depth
  },
  hash: (depth) => depth * 0x10000,
})

export const syntax: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    function at(i: number) {
      const code = input.peek(i)
      return code < 0 ? '' : String.fromCharCode(code)
    }
    function emit(term: number, length: number) {
      input.advance(length)
      input.acceptToken(term)
    }
    function end(i: number) {
      return !at(i) || /[\r\n]/.test(at(i))
    }
    function blank(i: number) {
      return /[ \t]/.test(at(i))
    }
    function nextLine(i: number) {
      while (!end(i)) i++
      if (at(i) === '\r') i++
      if (at(i) === '\n') i++
      while (blank(i)) i++
      return i
    }
    function lineAt(offset: number) {
      let line = ''
      for (let i = offset; !end(i); i++) line += at(i)
      return line
    }
    const legacy = !stack.dialectEnabled(terms.Dialect_ahk2)
    const modern = !stack.dialectEnabled(terms.Dialect_ahk)
    function commentEnd(offset: number) {
      let i = offset + 2
      while (at(i)) {
        if (end(i)) {
          i = nextLine(i)
          if (at(i) === '*' && at(i + 1) === '/') return i + 2
        } else if (modern && at(i) === '*' && at(i + 1) === '/') {
          const close = i + 2
          i = close
          while (blank(i)) i++
          if (end(i)) return close
        } else i++
      }
      return i
    }
    function scanExpression(offset: number) {
      let depth = 0
      let quote = ''
      let last = ''
      let i = offset
      for (; !end(i); i++) {
        const c = at(i)
        if (blank(i)) continue
        if (c === ESCAPE && !end(i + 1)) i++
        else if (quote) {
          if (c === quote) quote = ''
        } else if (c === '"' || (modern && c === "'")) quote = c
        else if (c === ';' && blank(i - 1)) break
        else if (/[([{]/.test(c)) depth++
        else if (/[)\]}]/.test(c) && --depth < 0) break
        last = c
      }
      return { i, depth, last }
    }
    function hasBody(offset: number) {
      let { i } = scanExpression(offset)
      if (at(i) !== ')') return false
      i++
      while (blank(i)) i++
      return at(end(i) ? nextLine(i) : i) === '{'
    }
    function isBinding(line: string) {
      return keyPattern.test(line) || /^:[^:\s]*:.+?::/.test(line)
    }
    function resumesStatement(offset: number) {
      const line = lineAt(offset)
      if (isBinding(line)) return true
      if (!assignment.test(line)) return false
      const { i, depth, last } = scanExpression(offset)
      if (depth || /[,?+*/&|.-]/.test(last)) return false
      let next = nextLine(i)
      while (at(next)) {
        if (end(next) || at(next) === ';') next = nextLine(next)
        else if (at(next) === '/' && at(next + 1) === '*') {
          next = commentEnd(next)
          while (blank(next)) next++
        } else break
      }
      const following = lineAt(next)
      return (
        isBinding(following) || !/^(?:!=|[,)}\]?+*/&|.=:<>^~-]|(?:and|or|is)\b)/i.test(following)
      )
    }
    const first = at(0)
    if (first && end(0)) {
      const size = first === '\r' && at(1) === '\n' ? 2 : 1
      const next = nextLine(0)
      if (stack.canShift(terms.sectionBreak) && at(next) === '(' && !lineAt(next).includes(')'))
        return emit(terms.sectionBreak, size)
      if (stack.canShift(terms.innerBreak) && !resumesStatement(next))
        return emit(terms.innerBreak, size)
      return
    }
    if (end(0) || blank(0) || first === BOM) return
    const start = stack.canShift(terms.Key)
    if (
      first === ';' &&
      (start || blank(-1) || end(-1)) &&
      !(start && at(1) === ':' && at(2) === ':')
    ) {
      let i = 1
      while (!end(i)) i++
      return emit(terms.Comment, i)
    }
    if (first === '/' && at(1) === '*' && stack.canShift(terms.BlockComment)) {
      let i = -1
      while (blank(i)) i--
      if (end(i) || at(i) === BOM) return emit(terms.BlockComment, commentEnd(0))
    }
    const commandText = stack.canShift(terms.Text)
    const text = commandText || stack.canShift(terms.legacyText)
    if (text && first === '%' && blank(1) && stack.canShift(terms.Percent))
      return emit(terms.Percent, 1)
    if (first === '%' && stack.canShift(terms.Dereference)) {
      let i = 1
      while (/[\w#@\u{80}-\u{FEFE}]/u.test(at(i))) i++
      if (i > 1 && at(i) === '%') return emit(terms.Dereference, i + 1)
    }
    if (text || stack.canShift(terms.Replacement) || stack.canShift(terms.DirectiveValue)) {
      const term = text
        ? commandText
          ? terms.Text
          : terms.legacyText
        : stack.canShift(terms.Replacement)
          ? terms.Replacement
          : terms.DirectiveValue
      let i = 0,
        last = 0
      while (!end(i)) {
        if (at(i) === ';' && blank(i - 1)) break
        if (text && ((at(i) === ',' && commandText) || (i && at(i) === '%'))) break
        if (at(i) === ESCAPE && !end(i + 1)) i++
        if (!blank(i)) last = i + 1
        i++
      }
      if (last) emit(term, last)
      return
    }
    if (start) {
      const line = lineAt(0)
      const method = /^static[ \t]+[\w#@]+\(/i.exec(line)
      if (method && hasBody(method[0].length)) return emit(terms.StaticModifier, 6)
      const trigger = /^:([^:\s]*):.+?::/.exec(line)
      if (trigger)
        return emit(
          /x(?!0)/i.test(trigger[1] ?? '') ? terms.ExecuteTrigger : terms.Trigger,
          trigger[0].length,
        )
      const key = keyPattern.exec(line)
      if (key) return emit(terms.Key, key[0].length)
      const label = /^[^\s:,]+:(?=\s|$)/.exec(line)
      if (label) return emit(terms.Label, label[0].length)
      const directive = /^#\w+/.exec(line)
      if (directive) return emit(terms.DirectiveName, directive[0].length)
    }
    const quote = first === '"' || (modern && first === "'")
    const section = first === '(' && stack.canShift(terms.sectionBody)
    if (quote || section || (start && first === '(')) {
      let i = 1
      if (quote) {
        while (!end(i)) {
          if (at(i) === first) {
            if (!legacy || at(i + 1) !== first) return emit(terms.String, i + 1)
            i++
          } else if (at(i) === ESCAPE && !end(i + 1)) i++
          i++
        }
        i = nextLine(i)
        if (at(i) !== '(') return
      } else {
        while (!end(i)) {
          if (at(i) === ')') return
          i++
        }
        i = 0
      }
      i = nextLine(i)
      while (at(i) && at(i) !== ')') i = nextLine(i)
      if (at(i))
        return emit(
          section ? terms.sectionBody : terms.ContinuationSection,
          i + (quote && at(i + 1) === first ? 2 : 1),
        )
      return
    }
    if (first === '{') {
      let i = -1
      while (blank(i)) i--
      if (!stack.canShift(terms.CommandName) && (/[=(,[:?]/.test(at(i)) || end(i)))
        return emit(terms.ObjectStart, 1)
    }
    if (!/[a-z_#@\u{80}-\u{FEFE}]/iu.test(first)) return
    let name = first
    while (/[\w#@\u{80}-\u{FEFE}]/u.test(at(name.length))) name += at(name.length)
    const word = name.toLowerCase()
    let i = name.length
    while (blank(i)) i++
    if (at(-1) === '.')
      return emit(at(name.length) === '(' ? terms.MethodName : terms.PropertyName, name.length)
    if (stack.canShift(terms.ClauseKeyword) && ['else', 'catch', 'finally', 'until'].includes(word))
      return emit(terms.ClauseKeyword, name.length)
    if (stack.canShift(terms.Target)) {
      if (at(i) === ':' && at(i + 1) === '=') return emit(terms.Target, name.length)
      if (word === 'class') return emit(terms.ClassKeyword, name.length)
      if (
        /^(?:if|for|while|loop|until|switch|try|catch|finally|else|return|throw|continue|break)$/.test(
          word,
        )
      )
        return emit(terms.ControlKeyword, name.length)
    }
    if (stack.canShift(terms.Definition) && !keywords.has(word) && at(name.length) === '(') {
      if (hasBody(name.length + 1)) return emit(terms.Definition, name.length)
    }
    if (keywords.has(word)) return emit(terms.Keyword, name.length)
    if (word === 'true' || word === 'false') return emit(terms.Boolean, name.length)
    if (legacy && stack.canShift(terms.CommandName)) {
      if (at(i) === '=' && !/[=>]/.test(at(i + 1))) return emit(terms.LegacyName, name.length)
      if (
        at(i) === ',' ||
        (commands.has(word) &&
          (end(i) || i > name.length) &&
          at(i) !== ':' &&
          (!modern || at(i) === '%'))
      )
        return emit(terms.CommandName, name.length)
    }
    if (stack.canShift(terms.CallName) && i > name.length && !end(i) && /[\w"']/.test(at(i)))
      return emit(terms.CallName, name.length)
    if (at(name.length) === '(') return emit(terms.FunctionName, name.length)
  },
  { contextual: true },
)
