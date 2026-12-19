// Count the words in a text, most common first.
import { readFile } from 'node:fs/promises'

const WORD = /[\p{L}']+/gu

type Entry = [word: string, count: number]

interface Options {
  limit?: number
  readonly lowercase: boolean
}

export class WordCounter {
  readonly #counts = new Map<string, number>()

  constructor(private options: Options = { lowercase: true }) {}

  add(text: string): this {
    const input = this.options.lowercase ? text.toLowerCase() : text
    for (const [word] of input.matchAll(WORD)) {
      this.#counts.set(word, (this.#counts.get(word) ?? 0) + 1)
    }
    return this
  }

  top(limit = this.options.limit ?? 3): string[] {
    const entries: Entry[] = [...this.#counts]
    return entries
      .sort(([, a], [, b]) => b - a)
      .slice(0, limit)
      .map(([word, count]) => `${word}: ${count}`)
  }
}

export async function main(path: string): Promise<void> {
  const text = await readFile(path, 'utf8')
  const counter = new WordCounter().add(text)
  if (counter.top().length === 0) {
    throw new Error(`No words in ${path}`)
  }
  console.log(counter.top(5).join('\n'), { size: text.length, ok: true })
}
