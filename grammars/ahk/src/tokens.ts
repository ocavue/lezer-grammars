import { ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { BOM, ESCAPE } from './unicode.ts'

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
    const first = at(0)
    if (first && end(0) && stack.canShift(terms.innerBreak)) {
      let i = nextLine(0)
      while (/[\w#@\u{80}-\u{FEFE}]/u.test(at(i))) i++
      while (blank(i)) i++
      if (at(i) !== ':' || at(i + 1) !== '=')
        return emit(terms.innerBreak, first === '\r' && at(1) === '\n' ? 2 : 1)
    }
    if (end(0) || blank(0) || first === BOM) return
    const start = stack.canShift(terms.Key)
    const legacy = !stack.dialectEnabled(terms.Dialect_ahk2)
    const modern = !stack.dialectEnabled(terms.Dialect_ahk)
    if (
      first === ';' &&
      (start || blank(-1) || end(-1)) &&
      !(start && at(1) === ':' && at(2) === ':')
    ) {
      let i = 1
      while (!end(i)) i++
      return emit(terms.Comment, i)
    }
    if (start && first === '/' && at(1) === '*') {
      let i = nextLine(2)
      while (at(i) && !(at(i) === '*' && at(i + 1) === '/')) i = nextLine(i)
      return emit(terms.BlockComment, at(i) ? i + 2 : i)
    }
    const text = stack.canShift(terms.Text)
    if (text && first === '%' && blank(1) && stack.canShift(terms.Percent))
      return emit(terms.Percent, 1)
    if (first === '%' && stack.canShift(terms.Dereference)) {
      let i = 1
      while (/[\w#@\u{80}-\u{FEFE}]/u.test(at(i))) i++
      if (i > 1 && at(i) === '%') return emit(terms.Dereference, i + 1)
    }
    if (text || stack.canShift(terms.Replacement) || stack.canShift(terms.DirectiveValue)) {
      const term = text
        ? terms.Text
        : stack.canShift(terms.Replacement)
          ? terms.Replacement
          : terms.DirectiveValue
      let i = 0,
        last = 0
      while (!end(i)) {
        if (at(i) === ';' && blank(i - 1)) break
        if (text && ((at(i) === ',' && stack.canShift(terms.Percent)) || (i && at(i) === '%')))
          break
        if (at(i) === ESCAPE && !end(i + 1)) i++
        if (!blank(i)) last = i + 1
        i++
      }
      if (last) emit(term, last)
      return
    }
    if (start) {
      let line = ''
      for (let i = 0; !end(i); i++) line += at(i)
      if (/^static[ \t]+[\w#@]+\([^)]*\)[ \t]*\{/i.test(line)) return emit(terms.StaticModifier, 6)
      const trigger = /^:([^:\s]*):.+?::/.exec(line)
      if (trigger)
        return emit(
          /x(?!0)/i.test(trigger[1] ?? '') ? terms.ExecuteTrigger : terms.Trigger,
          trigger[0].length,
        )
      const key = /^[^:\s"']+(?:[ \t]+&[ \t]+[^:\s"']+)?(?:[ \t]+up)?::/i.exec(line)
      if (key) return emit(terms.Key, key[0].length)
      const label = /^[^\s:,]+:(?=\s|$)/.exec(line)
      if (label) return emit(terms.Label, label[0].length)
      const directive = /^#\w+/.exec(line)
      if (directive) return emit(terms.DirectiveName, directive[0].length)
    }
    const quote = first === '"' || (modern && first === "'")
    if (quote || (start && first === '(')) {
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
      if (at(i)) return emit(terms.ContinuationSection, i + (quote && at(i + 1) === first ? 2 : 1))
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
      let j = name.length
      while (!end(j) && at(j) !== ')') j++
      if (at(j) === ')') {
        j++
        while (blank(j)) j++
        if (at(j) === '{') return emit(terms.Definition, name.length)
      }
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
