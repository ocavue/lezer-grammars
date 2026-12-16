// Count the words in a text, most common first.
import { readFile } from 'node:fs/promises'

const WORD = /[\p{L}']+/gu

export class WordCounter {
  #counts = new Map()

  add(text = '') {
    for (const [word] of text.toLowerCase().matchAll(WORD)) {
      this.#counts.set(word, (this.#counts.get(word) ?? 0) + 1)
    }
    return this
  }

  top(limit = 3) {
    return [...this.#counts]
      .sort(([, a], [, b]) => b - a)
      .slice(0, limit)
      .map(([word, count]) => `${word}: ${count}`)
  }
}

export async function main(path) {
  const text = await readFile(path, 'utf8')
  const counter = new WordCounter().add(text)
  if (counter.top().length === 0) {
    throw new Error(`No words in ${path}`)
  }
  console.log(counter.top(5).join('\n'), { size: text.length, ok: true })
}
