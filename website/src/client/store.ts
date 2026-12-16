import { createContext, createSignal, type Context } from '@aria-ui/core'
import { TreeFragment, type Parser, type Tree } from '@lezer/common'

import { diff } from '../lib/editor.ts'
import { collectErrors, type TextRange } from '../lib/highlight.ts'
import { flattenTree, type TreeRow } from '../lib/tree.ts'

export interface ParseResult {
  text: string
  tree: Tree
  errors: TextRange[]
  rows: TreeRow[]
  duration: number
}

export class PlaygroundStore {
  readonly result = createSignal<ParseResult | undefined>(undefined)
  readonly initial = createSignal('')
  readonly selection = createSignal<TextRange>({ from: 0, to: 0 })
  readonly hover = createSignal<TextRange | undefined>(undefined)

  private parser: Parser | undefined
  private input: HTMLTextAreaElement | undefined
  private fragments: readonly TreeFragment[] = []
  private text = ''

  setParser(parser: Parser): void {
    this.parser = parser
    this.parse()
  }

  setInput(input: HTMLTextAreaElement): void {
    this.input = input
    this.initial.set(input.defaultValue)
    this.parse()
  }

  parse(): void {
    const { parser, input } = this
    if (!parser || !input) {
      return
    }
    this.fragments = TreeFragment.applyChanges(this.fragments, [diff(this.text, input.value)])
    this.text = input.value
    const start = performance.now()
    const tree = parser.parse(this.text, this.fragments)
    const duration = performance.now() - start
    this.fragments = TreeFragment.addTree(tree, this.fragments)
    this.result.set({
      text: this.text,
      tree,
      errors: collectErrors(tree),
      rows: flattenTree(tree),
      duration,
    })
  }

  select({ from, to }: TextRange): void {
    this.input?.focus({ preventScroll: true })
    this.input?.setSelectionRange(from, to)
    this.selection.set({ from, to })
  }

  reset(): void {
    const { input } = this
    if (!input) {
      return
    }
    const initial = this.initial.get()
    input.focus({ preventScroll: true })
    input.select()
    if (!document.execCommand('insertText', false, initial)) {
      input.value = initial
      this.parse()
    }
    this.select({ from: 0, to: 0 })
  }

  load(text: string): void {
    if (!this.input) {
      return
    }
    this.initial.set(text)
    this.input.value = text
    this.input.setSelectionRange(0, 0)
    this.parse()
    this.selection.set({ from: 0, to: 0 })
  }
}

export const playgroundContext: Context<PlaygroundStore> = createContext('lg-playground')
