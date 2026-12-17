import { Tree, TreeBuffer } from '@lezer/common'
import type { InputStream, Stack } from '@lezer/lr'
import { ContextTracker, ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { BACKSLASH, MINUS, NEWLINE, PLUS, SPACE } from './unicode.ts'

type Header = 'none' | 'git' | 'old' | 'binary'

class HunkContext {
  readonly header: Header
  readonly oldLines: number
  readonly newLines: number

  constructor(header: Header, oldLines: number, newLines: number) {
    this.header = header
    this.oldLines = oldLines
    this.newLines = newLines
  }

  get hash(): number {
    const header = ['none', 'git', 'old', 'binary'].indexOf(this.header)
    return Math.trunc(((this.oldLines * 65599 + this.newLines) * 4 + header) % 2 ** 31)
  }
}

const initial = new HunkContext('none', 0, 0)

const HUNK_HEADER = /^@@ -\d+(?:,(\d+))? \+\d+(?:,(\d+))? @@/

const INDEX = /^index [\da-f]+(?:,[\da-f]+)*\.\.[\da-f]+/

const GIT_META = [
  'old mode ',
  'new mode ',
  'deleted file mode ',
  'new file mode ',
  'copy from ',
  'copy to ',
  'rename from ',
  'rename to ',
  'similarity index ',
  'dissimilarity index ',
  'GIT binary patch',
]

const BINARY_META = ['literal ', 'delta ']

function stripPrefix(name: string): string {
  return name.slice(name.indexOf('/') + 1)
}

function hasGitNames(names: string): boolean {
  if (names.startsWith('"')) return true
  for (let i = names.indexOf(' '); i >= 0; i = names.indexOf(' ', i + 1)) {
    if (stripPrefix(names.slice(0, i)) === stripPrefix(names.slice(i + 1))) return true
  }
  return false
}

function isMetaLine(text: string): boolean {
  if (text.startsWith('index ')) return INDEX.test(text)
  return GIT_META.some((prefix) => text.startsWith(prefix))
}

function isCommand(text: string, next: string): boolean {
  if (text.startsWith('diff --git ')) {
    const renamed = /^(?:rename|copy|similarity|dissimilarity) /.test(next)
    const header = isMetaLine(next) || next.startsWith('--- ')
    if (!renamed && !header && !hasGitNames(text.slice(11))) return false
  } else if (!/^diff -[^-]/.test(text) && !text.startsWith('diff --unified')) {
    return false
  }
  return isMetaLine(next) || next.startsWith('--- ') || next.startsWith('Binary files ')
}

function char(input: InputStream, offset: number): number {
  return input.peek(offset)
}

function lineLength(input: InputStream, offset: number): number {
  let length = 0
  while (true) {
    const next = char(input, offset + length)
    if (next < 0 || next === NEWLINE) return length
    length++
  }
}

function peekLine(input: InputStream, offset: number): string {
  let text = ''
  for (let i = offset; ; i++) {
    const next = char(input, i)
    if (next < 0 || next === NEWLINE) return text
    text += String.fromCharCode(next)
  }
}

function readLineBefore(input: InputStream, to: number): string {
  let text = ''
  for (let offset = to - input.pos - 1; ; offset--) {
    const next = char(input, offset)
    if (next < 0 || next === NEWLINE) return text
    text = String.fromCharCode(next) + text
  }
}

function parseHunkHeader(text: string): HunkContext {
  const match = HUNK_HEADER.exec(text)
  if (!match) return initial
  return new HunkContext('none', Number(match[1] ?? 1), Number(match[2] ?? 1))
}

function classify(context: HunkContext, text: string, next: () => string[]): number {
  if (text.startsWith('diff ') && isCommand(text, next()[0])) return terms.Command
  if (text.startsWith('Binary files ')) return terms.Meta
  if (context.header === 'binary' && BINARY_META.some((prefix) => text.startsWith(prefix))) {
    return terms.Meta
  }
  if (context.header === 'git' && isMetaLine(text)) {
    return terms.Meta
  }
  if (text.startsWith('--- ')) {
    const [second, third] = next()
    if (second.startsWith('+++ ') && third.startsWith('@@ -')) return terms.OldFile
  }
  if (context.header === 'old' && text.startsWith('+++ ')) return terms.NewFile
  if (HUNK_HEADER.test(text)) return terms.HunkHeader
  return terms.Text
}

export const lineTokenizer: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (stack.canShift(terms.Context)) {
      const first = char(input, 0)
      const term =
        first === PLUS
          ? terms.Inserted
          : first === MINUS
            ? terms.Deleted
            : first === BACKSLASH
              ? terms.NoNewline
              : terms.Context
      input.acceptToken(term, lineLength(input, 0))
      return
    }
    if (!stack.canShift(terms.Text)) return
    const length = lineLength(input, 0)
    if (length === 0) return
    const text = peekLine(input, 0)
    const context = stack.context as HunkContext
    input.acceptToken(
      classify(context, text, () => {
        const second = peekLine(input, length + 1)
        return [second, peekLine(input, length + second.length + 2)]
      }),
      length,
    )
  },
  { contextual: true },
)

function continuesHunk(context: HunkContext, next: number): boolean {
  if (next === BACKSLASH) return true
  if (next === PLUS) return context.newLines > 0
  if (next === MINUS) return context.oldLines > 0
  if (next === SPACE || next === NEWLINE) return context.oldLines > 0 && context.newLines > 0
  return false
}

export const breakTokenizer: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (input.next !== NEWLINE) return
    const context = stack.context as HunkContext
    const term =
      stack.canShift(terms.hunkBreak) && continuesHunk(context, char(input, 1))
        ? terms.hunkBreak
        : terms.newline
    input.acceptToken(term, 1)
  },
  { contextual: true },
)

function apply(context: HunkContext, term: number, line: () => string): HunkContext {
  switch (term) {
    case terms.Command:
      return new HunkContext('git', 0, 0)
    case terms.Meta:
      return line().startsWith('GIT binary patch') ? new HunkContext('binary', 0, 0) : context
    case terms.OldFile:
      return new HunkContext('old', 0, 0)
    case terms.Text:
      return context.header === 'binary' ? context : initial
    case terms.NewFile:
      return initial
    case terms.HunkHeader:
      return parseHunkHeader(line())
    case terms.Context:
      return new HunkContext('none', context.oldLines - 1, context.newLines - 1)
    case terms.Inserted:
      return new HunkContext('none', context.oldLines, context.newLines - 1)
    case terms.Deleted:
      return new HunkContext('none', context.oldLines - 1, context.newLines)
    default:
      return context
  }
}

export const trackHunk: ContextTracker<HunkContext> = new ContextTracker<HunkContext>({
  start: initial,
  shift: (context, term, stack: Stack, input) => {
    return apply(context, term, () => readLineBefore(input, stack.pos))
  },
  reuse: (context, node, stack, input) => {
    const start = stack.pos - node.length
    const tree = node instanceof TreeBuffer ? new Tree(node.type, [node], [0], node.length) : node
    let result = context
    tree.iterate({
      enter: (child) => {
        result = apply(result, child.type.id, () => readLineBefore(input, start + child.to))
      },
    })
    return result
  },
  hash: (context) => context.hash * 0x10000,
})
